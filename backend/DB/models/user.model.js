import { Schema, model } from "mongoose";

const userSchema = new Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    minLength: 5,
    maxLength: 20
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true
  },
  password: {
    type: String,
    required: true,
    minLength: 6,
  }
  
}, 
{ 
  timestamps: true 
});


const User = model("User", userSchema);

export default User;
