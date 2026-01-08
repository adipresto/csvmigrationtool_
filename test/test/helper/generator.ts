import { faker } from '@faker-js/faker';

export class DataGenerator {
  static generateEmail(): string {
    return faker.internet.email();
  }

  static generatePassword(): string {
    return faker.internet.password({ length: 12, memorable: false });
  }

  static generateUsername(): string {
    return faker.internet.username();
  }

  static generateFirstName(): string {
    return faker.person.firstName();
  }

  static generateLastName(): string {
    return faker.person.lastName();
  }

  static generatePhoneNumber(): string {
    return faker.phone.number();
  }

  static generateRandomString(length: number = 10): string {
    return faker.string.alphanumeric(length);
  }

  static generateLoginCredentials() {
    return {
      email: this.generateEmail(),
      password: this.generatePassword(),
    };
  }

  static generateUserData() {
    return {
      firstName: this.generateFirstName(),
      lastName: this.generateLastName(),
      email: this.generateEmail(),
      password: this.generatePassword(),
      phone: this.generatePhoneNumber(),
    };
  }
}
