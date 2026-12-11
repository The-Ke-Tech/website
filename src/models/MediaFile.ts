import { Schema, models, model, deleteModel } from "mongoose";

const MediaFileSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    category: { type: String, default: "general", trim: true },
    kind: { type: String, enum: ["image", "video", "audio", "document", "other"], required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, default: 0 },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    resourceType: { type: String, enum: ["image", "video", "raw"], required: true },
  },
  { timestamps: true }
);

// In development, drop any cached older version of this model so schema changes apply
if (process.env.NODE_ENV !== "production" && models.MediaFile) {
  deleteModel("MediaFile");
}

export default models.MediaFile || model("MediaFile", MediaFileSchema);