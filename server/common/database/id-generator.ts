import { customAlphabet } from "nanoid";

// We use a typeorm datasource; you can use any other ORM to handle sql request
import appDatasource from "./app-datasource"; 

class IdGeneratorService {
  /**
   * Default alphabet for id generation
   * You can use any characters you want
   */
  #defaultAlphabet: string =
    "0123456789";
  /**
   * Default length for id generation
   * You can use any length you want
   */
  #defaultLength: number = 10;
  /**
   * Maximum number of attempts to generate a unique id
   */
  #maxControlAttempts: number = 10;

  /**
   * Generate a unique id by using default alphabet and length
   * @returns A unique id
   */
  default(): string {
    const nanoid = customAlphabet(this.#defaultAlphabet, this.#defaultLength);
    return nanoid();
  }

  /**
   * Generate a unique id with insurable attempts to generate a unique id
   * @param entity The database entity name
   * @param column The table column name
   * @returns A unique id
   */
  async dynamic(entity: string, column: string = "publicId"): Promise<string> {
    const nanoid = customAlphabet(this.#defaultAlphabet, this.#defaultLength);

    for (let attempt = 0; attempt < this.#maxControlAttempts; attempt++) {
      const value = nanoid();

      // Check if the reference is unique
      const exists = await appDatasource
        .createQueryBuilder()
        .select("1")
        .from(entity, "e")
        .where(`e.${column} = :value`, { value })
        .getRawOne();

      if (!exists) {
        return value;
      }
    }

    /**
     * If we reach this point, it means we've exceeded the maximum number of attempts
     * to generate a unique id. This is an unexpected situation, so we throw an error.
     * It's ideal to log the error for debugging purposes.
     */
    throw new Error(
      "Unable to generate a unique reference after multiple attempts"
    );
  }
}

export default new IdGeneratorService();
