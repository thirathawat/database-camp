package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path"
	"strings"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/coursejson"
	"github.com/thirathawat/database-camp/internal/mongodb"
)

// seed loads the starting content in dir into an empty database.
func seed(dir string) command {
	return func(ctx context.Context, _ config, database *mongodb.Database, output io.Writer) error {
		content, err := readStartingContent(os.DirFS(dir))
		if err != nil {
			return fmt.Errorf("read %s: %w", dir, err)
		}
		if err := database.Library().Seed(ctx, content); err != nil {
			return err
		}
		_, err = fmt.Fprintf(output, "Loaded %d topics, %d lessons and %d exams.\n", len(content.Topics), len(content.Lessons), len(content.Exams))
		return err
	}
}

// readStartingContent reads the folders topics, lessons and exams. The error
// names every file that cannot be read.
func readStartingContent(files fs.FS) (course.StartingContent, error) {
	topics, topicErr := readFolder[course.Topic](files, "topics")
	lessons, lessonErr := readFolder[course.Lesson](files, "lessons")
	exams, examErr := readFolder[course.Exam](files, "exams")
	return course.StartingContent{
		Topics:  topics,
		Lessons: lessons,
		Exams:   exams,
	}, errors.Join(topicErr, lessonErr, examErr)
}

// readFolder reads one document from each file. The name of the file is its ID.
func readFolder[T coursejson.Content](files fs.FS, folder string) (map[string]T, error) {
	entries, err := fs.ReadDir(files, folder)
	if err != nil {
		return nil, err
	}
	contents := map[string]T{}
	var errs []error
	for _, entry := range entries {
		file := path.Join(folder, entry.Name())
		id, isJSON := strings.CutSuffix(entry.Name(), ".json")
		if !isJSON {
			errs = append(errs, fmt.Errorf("%s is not a JSON file", file))
			continue
		}
		content, err := readContent[T](files, file)
		if err != nil {
			errs = append(errs, fmt.Errorf("%s: %w", file, err))
			continue
		}
		contents[id] = content
	}
	return contents, errors.Join(errs...)
}

func readContent[T coursejson.Content](files fs.FS, file string) (T, error) {
	data, err := fs.ReadFile(files, file)
	if err != nil {
		var none T
		return none, err
	}
	return coursejson.Unmarshal[T](data)
}
