import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { query } from '../../db/query';
import { generateToken } from '../../utils/jwt';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const result = await query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken({
      id: user.id,
      role: user.role,
      zone_id: user.zone_id
    });

    return res.json({
      token,
      user: {
        id: user.id,
        role: user.role,
        zone_id: user.zone_id
      }
    });

  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed' });
  }
};