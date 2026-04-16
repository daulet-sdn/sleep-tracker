export interface User {
  id:          number;
  username:    string;
  email:       string;
  date_joined: string;
}

export interface AuthTokens {
  access:  string;
  refresh: string;
  user?:   User;
}
