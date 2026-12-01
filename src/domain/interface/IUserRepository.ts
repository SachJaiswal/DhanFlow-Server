// =====================================================
// USER INTERFACE
// =====================================================

export interface IUser {
  user_generated_id: string;

  name: string;

  email: string;

  phone_number: string;

  user_id: string;

  password: string;

  created_by: string;

  created_at: Date;

  updated_at: Date;
}

// =====================================================
// USER REPOSITORY INTERFACE
// =====================================================

export interface IUserRepository {
  findByGeneratedId(user_generated_id: string): Promise<IUser | null>;
  findByUserId(user_id: string): Promise<IUser | null>;
  findByEmail(email: string): Promise<IUser | null>;
  create(user: IUser): Promise<IUser>;
  update(user_generated_id: string, updates: Partial<IUser>): Promise<boolean>;
  delete(user_generated_id: string): Promise<boolean>;
  listAll(): Promise<IUser[]>;
}
