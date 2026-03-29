import jwt from 'jsonwebtoken';

// const SECRET = 'supersecret'; // move to env later

// export const generateToken = (payload: any) => {
//   return jwt.sign(payload, SECRET, { expiresIn: '8h' });
// };

// export const verifyToken = (token: string) => {
//   return jwt.verify(token, SECRET);
// };

const SECRET = process.env.JWT_SECRET || 'supersecret';

export const generateToken = (payload: any) => {
  return jwt.sign(payload, SECRET, { expiresIn: '8h' });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, SECRET);
};