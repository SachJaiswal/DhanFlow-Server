// =====================================================
// IMPORTS
// =====================================================

import { IUser } from "../interface/IUserRepository";

// =====================================================
// USER MODEL
// =====================================================

class UserModel implements IUser {
  user_generated_id: string;

  name: string;

  email: string;

  phone_number: string;

  user_id: string;

  password: string;

  created_by: string;

  created_at: Date;

  updated_at: Date;

  constructor(data: IUser) {
    this.user_generated_id = data.user_generated_id;

    this.name = data.name;

    this.email = data.email;

    this.phone_number = data.phone_number;

    this.user_id = data.user_id;

    this.password = data.password;

    this.created_by = data.created_by;

    this.created_at = data.created_at;

    this.updated_at = data.updated_at;
  }
}

export default UserModel;
