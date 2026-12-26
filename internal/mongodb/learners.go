package mongodb

import (
	"context"
	"errors"
	"slices"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"

	"github.com/thirathawat/database-camp/internal/learner"
)

// LearnerStore keeps accounts and the progress in lessons.
type LearnerStore struct {
	collection *mongo.Collection
}

// Learners returns the storage of accounts and progress.
func (d *Database) Learners() LearnerStore {
	return LearnerStore{d.database.Collection(learnersCollection)}
}

// learnerRecord leaves out passwordReset, which is only written and matched.
type learnerRecord struct {
	ID                   string       `bson:"_id"`
	Name                 string       `bson:"name"`
	Email                string       `bson:"email"`
	PasswordHash         []byte       `bson:"passwordHash"`
	PasswordVersion      int          `bson:"passwordVersion"`
	Role                 learner.Role `bson:"role"`
	Points               int          `bson:"points"`
	CompletedActivityIDs []string     `bson:"completedActivityIds"`
	OpenedHints          []hintRecord `bson:"openedHints"`
	LastLessonID         string       `bson:"lastLessonId"`
	CreatedAt            time.Time    `bson:"createdAt"`
}

type passwordResetRecord struct {
	TokenHash string    `bson:"tokenHash"`
	ExpiresAt time.Time `bson:"expiresAt"`
}

// scoredRecord is the part of a learnerRecord that the leaderboard shows.
type scoredRecord struct {
	ID     string `bson:"_id"`
	Name   string `bson:"name"`
	Points int    `bson:"points"`
}

type hintRecord struct {
	ActivityID string `bson:"activityId"`
	HintID     string `bson:"hintId"`
}

func newLearnerRecord(account learner.Learner) learnerRecord {
	// An update cannot add to a list that is null.
	hints := []hintRecord{}
	for _, hint := range account.OpenedHints {
		hints = append(hints, hintRecord(hint))
	}
	return learnerRecord{
		ID:                   account.ID,
		Name:                 account.Name,
		Email:                account.Email,
		PasswordHash:         account.PasswordHash,
		PasswordVersion:      account.PasswordVersion,
		Role:                 account.Role,
		Points:               account.Points,
		CompletedActivityIDs: append([]string{}, account.CompletedActivityIDs...),
		OpenedHints:          hints,
		LastLessonID:         account.LastLessonID,
		CreatedAt:            account.CreatedAt,
	}
}

func (r learnerRecord) learner() learner.Learner {
	hints := make([]learner.HintKey, len(r.OpenedHints))
	for i, hint := range r.OpenedHints {
		hints[i] = learner.HintKey(hint)
	}
	return learner.Learner{
		ID:                   r.ID,
		Name:                 r.Name,
		Email:                r.Email,
		PasswordHash:         r.PasswordHash,
		PasswordVersion:      r.PasswordVersion,
		Role:                 r.Role,
		Points:               r.Points,
		CompletedActivityIDs: r.CompletedActivityIDs,
		OpenedHints:          hints,
		LastLessonID:         r.LastLessonID,
		CreatedAt:            r.CreatedAt,
	}
}

// Create adds an account. It returns learner.ErrEmailTaken when another one has
// the address.
func (s LearnerStore) Create(ctx context.Context, account learner.Learner) error {
	_, err := s.collection.InsertOne(ctx, newLearnerRecord(account))
	if mongo.IsDuplicateKeyError(err) && !isIDTaken(err) {
		return learner.ErrEmailTaken
	}
	return err
}

// Find returns learner.ErrNotFound when there is no account with id.
func (s LearnerStore) Find(ctx context.Context, id string) (learner.Learner, error) {
	return s.findOne(ctx, byID(id))
}

// FindByEmail returns learner.ErrNotFound when no account has the address.
func (s LearnerStore) FindByEmail(ctx context.Context, email string) (learner.Learner, error) {
	return s.findOne(ctx, byEmail(email))
}

func (s LearnerStore) findOne(ctx context.Context, filter bson.D) (learner.Learner, error) {
	var record learnerRecord
	if err := s.collection.FindOne(ctx, filter).Decode(&record); err != nil {
		return learner.Learner{}, notFoundIfMissing(err)
	}
	return record.learner(), nil
}

// Rename changes the name of the account.
func (s LearnerStore) Rename(ctx context.Context, id, name string) error {
	return s.set(ctx, byID(id), "name", name)
}

// AppointAdmin makes the account with the address an admin.
func (s LearnerStore) AppointAdmin(ctx context.Context, email string) error {
	return s.set(ctx, byEmail(email), "role", learner.RoleAdmin)
}

// SetLastLesson remembers the lesson that the learner opened last.
func (s LearnerStore) SetLastLesson(ctx context.Context, last learner.LastLesson) error {
	return s.set(ctx, byID(last.LearnerID), "lastLessonId", last.LessonID)
}

// SetPasswordReset replaces the password reset of the account with the address.
func (s LearnerStore) SetPasswordReset(ctx context.Context, email string, reset learner.PasswordReset) error {
	return s.set(ctx, byEmail(email), "passwordReset", passwordResetRecord(reset))
}

// ResetPassword uses the password reset with the token, unless it has expired at
// change.At, or returns learner.ErrNotFound.
func (s LearnerStore) ResetPassword(ctx context.Context, change learner.PasswordChange) (learner.Learner, error) {
	filter := bson.D{
		{Key: "passwordReset.tokenHash", Value: change.TokenHash},
		{Key: "passwordReset.expiresAt", Value: bson.D{{Key: "$gt", Value: change.At}}},
	}
	return s.change(ctx, filter, bson.D{
		{Key: "$set", Value: bson.D{{Key: "passwordHash", Value: change.PasswordHash}}},
		{Key: "$unset", Value: bson.D{{Key: "passwordReset", Value: ""}}},
		{Key: "$inc", Value: bson.D{{Key: "passwordVersion", Value: 1}}},
	})
}

// set changes one field of the account that matches filter, or returns
// learner.ErrNotFound.
func (s LearnerStore) set(ctx context.Context, filter bson.D, field string, value any) error {
	result, err := s.collection.UpdateOne(ctx, filter, bson.D{{Key: "$set", Value: bson.D{{Key: field, Value: value}}}})
	if err != nil {
		return err
	}
	if result.MatchedCount == 0 {
		return learner.ErrNotFound
	}
	return nil
}

// CompleteActivity completes the activity and adds its points, unless it is
// completed already.
func (s LearnerStore) CompleteActivity(ctx context.Context, completion learner.Completion) (total int, isFirst bool, err error) {
	filter := append(byID(completion.LearnerID), bson.E{Key: "completedActivityIds", Value: bson.D{{Key: "$ne", Value: completion.ActivityID}}})
	account, err := s.change(ctx, filter, bson.D{
		{Key: "$push", Value: bson.D{{Key: "completedActivityIds", Value: completion.ActivityID}}},
		{Key: "$inc", Value: bson.D{{Key: "points", Value: completion.Points}}},
	})
	isFirst = err == nil
	if errors.Is(err, learner.ErrNotFound) {
		account, err = s.Find(ctx, completion.LearnerID)
	}
	return account.Points, isFirst, err
}

// OpenHint opens the hint and takes its cost, unless it is open already. It
// returns learner.ErrHintUnaffordable when the points do not cover the cost.
func (s LearnerStore) OpenHint(ctx context.Context, purchase learner.HintPurchase) (points int, err error) {
	hint := hintRecord(purchase.Hint)
	filter := append(byID(purchase.LearnerID),
		bson.E{Key: "points", Value: bson.D{{Key: "$gte", Value: purchase.Cost}}},
		bson.E{Key: "openedHints", Value: bson.D{{Key: "$not", Value: bson.D{{Key: "$elemMatch", Value: hint}}}}},
	)
	account, err := s.change(ctx, filter, bson.D{
		{Key: "$push", Value: bson.D{{Key: "openedHints", Value: hint}}},
		{Key: "$inc", Value: bson.D{{Key: "points", Value: -purchase.Cost}}},
	})
	if !errors.Is(err, learner.ErrNotFound) {
		return account.Points, err
	}
	account, err = s.Find(ctx, purchase.LearnerID)
	if err != nil {
		return 0, err
	}
	if !slices.Contains(account.OpenedHints, purchase.Hint) {
		return account.Points, learner.ErrHintUnaffordable
	}
	return account.Points, nil
}

// ListTop returns the learners with the most points, and among equals those who
// registered first. Admins are left out.
func (s LearnerStore) ListTop(ctx context.Context, limit int) ([]learner.ScoredLearner, error) {
	order := bson.D{
		{Key: "points", Value: -1},
		{Key: "createdAt", Value: 1},
	}
	cursor, err := s.collection.Find(ctx, bson.D{{Key: "role", Value: learner.RoleLearner}}, options.Find().
		SetProjection(bson.D{
			{Key: "name", Value: 1},
			{Key: "points", Value: 1},
		}).
		SetSort(order).
		SetLimit(int64(limit)))
	if err != nil {
		return nil, err
	}
	var records []scoredRecord
	if err := cursor.All(ctx, &records); err != nil {
		return nil, err
	}
	top := make([]learner.ScoredLearner, len(records))
	for i, record := range records {
		top[i] = learner.ScoredLearner(record)
	}
	return top, nil
}

// CountAbove returns how many learners have more points. Admins are left out.
func (s LearnerStore) CountAbove(ctx context.Context, points int) (int, error) {
	count, err := s.collection.CountDocuments(ctx, bson.D{
		{Key: "role", Value: learner.RoleLearner},
		{Key: "points", Value: bson.D{{Key: "$gt", Value: points}}},
	})
	return int(count), err
}

// change updates the account that matches filter and returns it as it is
// afterwards, or returns learner.ErrNotFound.
func (s LearnerStore) change(ctx context.Context, filter, update bson.D) (learner.Learner, error) {
	var record learnerRecord
	after := options.FindOneAndUpdate().SetReturnDocument(options.After)
	if err := s.collection.FindOneAndUpdate(ctx, filter, update, after).Decode(&record); err != nil {
		return learner.Learner{}, notFoundIfMissing(err)
	}
	return record.learner(), nil
}

func byEmail(email string) bson.D {
	return bson.D{{Key: "email", Value: email}}
}

// notFoundIfMissing replaces the driver's error for no document with
// learner.ErrNotFound.
func notFoundIfMissing(err error) error {
	if errors.Is(err, mongo.ErrNoDocuments) {
		return learner.ErrNotFound
	}
	return err
}
