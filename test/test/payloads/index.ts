export const loginPayload = {
  validCredentials: {
    email: 'testuser@example.com',
    password: 'Password123',
  },
  invalidCredentials: {
    email: 'invalid@example.com',
    password: 'wrong',
  },
  emptyCredentials: {
    email: '',
    password: '',
  },
  invalidEmailFormat: {
    email: 'notanemail',
    password: 'Password123',
  },
};

export const userPayload = {
  validUser: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    password: 'SecurePass123!',
    phone: '+1234567890',
  },
  minimumUser: {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
    password: 'SecurePass456!',
  },
};
