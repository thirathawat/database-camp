export interface ResetPasswordParams {
  /** Of the link that was issued for the account. */
  token: string;
  password: string;
}
