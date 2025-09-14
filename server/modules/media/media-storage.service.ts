import { mediaDatasource } from "../../common/database/media-datasource";
import { MediaEntity } from "./media.model";
import { Readable } from "stream";
import { toNumberValue, toStringValue } from "../../common/helpers/formatter.helper";

export interface Media {
  buffer: Readable;
  originalName: string;
  size: number;
  mediaType: string;
  extension: string;
}

/**
 * Media Storage Service
 * Store media in sqlite database
 */
class MediaStorageService {

  /**
   * Save media in sqlite database
   * @param file 
   * @returns uid 
   */
  async save(file: Express.Multer.File): Promise<string> {
    const { originalname, size, buffer, mimetype } = file;
    const extension = originalname.split(".").pop();
    const uid = crypto.randomUUID();
    await mediaDatasource
      .createQueryBuilder()
      .insert()
      .into(MediaEntity)
      .values({
        publicUid: uid,
        originalName: originalname,
        size,
        mediaType: mimetype,
        binary: buffer,
        extension,
      })
      .execute();
    return uid;
  }

  /**
   * Get media from sqlite database
   * @param uid 
   * @returns media
   */
  async get(uid: string): Promise<Media | null> {
    const media = await mediaDatasource
      .createQueryBuilder()
      .addSelect("m.binary", "binary")
      .addSelect("m.originalName", "originalName")
      .addSelect("m.size", "size")
      .addSelect("m.mediaType", "mediaType")
      .addSelect("m.extension", "extension")
      .from(MediaEntity, "m")
      .where("m.publicUid = :uid", { uid })
      .getRawOne();

    if (!media) return null;

    const bufferStream = new Readable();
    bufferStream.push(media.binary);
    bufferStream.push(null);

    return {
      buffer: bufferStream,
      originalName: toStringValue(media.originalName),
      size: toNumberValue(media.size),
      mediaType: toStringValue(media.mediaType),
      extension: toStringValue(media.extension),
    };
  }

  /**
   * Delete media from sqlite database
   * @param uid 
   */
  async delete(uid: string): Promise<void> {
    await mediaDatasource
      .createQueryBuilder()
      .delete()
      .from(MediaEntity)
      .where("publicUid = :uid", { uid })
      .execute();
  }
}

export default new MediaStorageService();
