import { Router, Request, Response } from "express";
import { upload } from "../../../infrastructure/upload/multer";
import ConstantController from "../controller/constant_controller";

const const_router = Router();

const_router.get("/", (req: Request, res: Response) => {
  res.json({ message: "Server is up and running." });
});

const_router.get("/health", (req: Request, res: Response) => {
  res.json({ message: "Server is healthy, up and running." });
});

const_router.post(
  "/images/upload-images",
  upload.array("images"),
  ConstantController.uploadImage,
);

export default const_router;
