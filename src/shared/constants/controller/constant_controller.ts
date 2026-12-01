import { Request, Response } from "express";
import ThrowError from "../../../presentation/http/middelwares/error";
import path from "path";
import { StorageFactory } from "../../../infrastructure/storage/factory/StorageFactory";
import { env } from "../../../infrastructure/config/env";

class ConstantController {
  static uploadImage = async (req: Request, res: Response) => {
    try {
      if (!req.files || !Array.isArray(req.files)) {
        throw new Error("No files uploaded");
      }

      let { image_name, image_path } = req.body;

      if (typeof image_name == "string") {
        image_name = [image_name];
      }

      if (image_path === null || image_name === null) {
        throw new ThrowError(
          401,
          "Incomplete input,",
          "Image path or image name is not specified",
        );
      }

      if (req.files.length !== image_name.length) {
        throw new ThrowError(
          401,
          "Insufficient names",
          "Number of files does not match the number of image name.",
        );
      }

      // Resolve the configured storage provider dynamically (local, aws, azure, or gcp)
      const storageProvider = StorageFactory.create(env.storageProvider);

      const urls: string[] = await Promise.all(
        req.files.map(async (file: Express.Multer.File, index: number) => {
          const ext = path.extname(file.originalname);
          const customName = `${image_name[index]}${ext}`;

          // Create custom file descriptor to override the default naming behaviour of Multer
          const renamedFile = {
            ...file,
            originalname: customName,
          } as Express.Multer.File;

          const url = await storageProvider.uploadFile(renamedFile, image_path);
          return url;
        }),
      );

      res.json({ urls });
    } catch (error) {
      if (error instanceof ThrowError) {
        res.status(error.code).json({
          code: error.code,
          title: error.title,
          message: error.message,
        });
      } else if (error instanceof Error) {
        res
          .status(500)
          .json({ code: 500, title: error.name, message: error.message });
      } else {
        res
          .status(500)
          .json({ code: 500, title: "Error", message: "Unknown Server Error" });
      }
    }
  };
}

export default ConstantController;
