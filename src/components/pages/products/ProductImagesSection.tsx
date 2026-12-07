"use client";

import { useRef, useState, type ChangeEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import { Alert, Badge, Button, Card, CardTitle } from "@/components/ui";
import { validateProductImageFile } from "@/lib/validation";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import {
  useDeleteProductImageMutation,
  useListProductImagesQuery,
  useReplaceProductImageMutation,
  useUpdateProductImageMetadataMutation,
  useUploadProductImageMutation,
} from "@/store/api/productsApi";
import type { ProductImage } from "@/types/api";

export interface QueuedProductImage {
  id: string;
  file: File;
  previewUrl: string;
  isPrimary: boolean;
}

export interface ProductImagesSectionProps {
  productId?: string;
  fallbackImages?: ProductImage[];
  queuedImages: QueuedProductImage[];
  onQueuedImagesChange: (images: QueuedProductImage[]) => void;
}

/**
 * Manages local queued image files during creation and Cloudinary images via RTK Query during editing.
 */
export function ProductImagesSection({
  productId,
  fallbackImages = [],
  queuedImages,
  onQueuedImagesChange,
}: ProductImagesSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingImageId, setReplacingImageId] = useState<string | null>(null);
  const [busyImageId, setBusyImageId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: fetchedImages } = useListProductImagesQuery(productId ?? "", {
    skip: !productId,
  });
  const [uploadImage, { isLoading: uploading }] =
    useUploadProductImageMutation();
  const [replaceImage] = useReplaceProductImageMutation();
  const [updateMetadata] = useUpdateProductImageMetadataMutation();
  const [deleteImage] = useDeleteProductImageMutation();

  const existingImages = fetchedImages ?? fallbackImages;

  const handleFilePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setError(null);
    for (const file of files) {
      const validationError = validateProductImageFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    if (productId) {
      try {
        const baseOrder = existingImages.length;
        for (let i = 0; i < files.length; i++) {
          await uploadImage({
            productId,
            file: files[i],
            displayOrder: baseOrder + i,
            isPrimary: baseOrder === 0 && i === 0,
          }).unwrap();
        }
      } catch (err) {
        setError(getRtkErrorMessage(err, "Failed to upload image."));
      }
      return;
    }

    const hasPrimary = queuedImages.some((img) => img.isPrimary);
    const additions: QueuedProductImage[] = files.map((file, idx) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
      file,
      previewUrl: URL.createObjectURL(file),
      isPrimary: !hasPrimary && idx === 0,
    }));
    onQueuedImagesChange([...queuedImages, ...additions]);
  };

  const handleSetQueuedPrimary = (id: string) => {
    onQueuedImagesChange(
      queuedImages.map((img) => ({ ...img, isPrimary: img.id === id })),
    );
  };

  const handleMoveQueued = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= queuedImages.length) return;
    const next = [...queuedImages];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onQueuedImagesChange(next);
  };

  const handleRemoveQueued = (id: string) => {
    const removed = queuedImages.find((img) => img.id === id);
    if (removed) URL.revokeObjectURL(removed.previewUrl);
    const remaining = queuedImages.filter((img) => img.id !== id);
    if (
      removed?.isPrimary &&
      remaining.length > 0 &&
      !remaining.some((img) => img.isPrimary)
    ) {
      remaining[0] = { ...remaining[0], isPrimary: true };
    }
    onQueuedImagesChange(remaining);
  };

  const handleSetExistingPrimary = async (imageId: string) => {
    if (!productId) return;
    setError(null);
    setBusyImageId(imageId);
    try {
      await updateMetadata({
        productId,
        imageId,
        payload: { is_primary: true },
      }).unwrap();
    } catch (err) {
      setError(getRtkErrorMessage(err, "Failed to update primary image."));
    } finally {
      setBusyImageId(null);
    }
  };

  const handleMoveExisting = async (index: number, direction: -1 | 1) => {
    if (!productId) return;
    const target = index + direction;
    if (target < 0 || target >= existingImages.length) return;

    const current = existingImages[index];
    const swapped = existingImages[target];
    setError(null);
    setBusyImageId(current.id);
    try {
      await updateMetadata({
        productId,
        imageId: current.id,
        payload: { display_order: target },
      }).unwrap();
      await updateMetadata({
        productId,
        imageId: swapped.id,
        payload: { display_order: index },
      }).unwrap();
    } catch (err) {
      setError(getRtkErrorMessage(err, "Failed to reorder images."));
    } finally {
      setBusyImageId(null);
    }
  };

  const handleDeleteExisting = async (imageId: string) => {
    if (!productId) return;
    setError(null);
    setBusyImageId(imageId);
    try {
      await deleteImage({ productId, imageId }).unwrap();
    } catch (err) {
      setError(getRtkErrorMessage(err, "Failed to delete image."));
    } finally {
      setBusyImageId(null);
    }
  };

  const handleReplaceFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = replacingImageId;
    e.target.value = "";
    setReplacingImageId(null);

    if (!file || !targetId || !productId) return;

    const validationError = validateProductImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setBusyImageId(targetId);
    try {
      await replaceImage({ productId, imageId: targetId, file }).unwrap();
    } catch (err) {
      setError(getRtkErrorMessage(err, "Failed to replace image."));
    } finally {
      setBusyImageId(null);
    }
  };

  const totalCount = productId ? existingImages.length : queuedImages.length;

  return (
    <Card className="mt-5 px-7 py-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>Product Images</CardTitle>
          <p className="text-[12.5px] text-ink-muted mt-0.5">
            JPEG, PNG, WebP, GIF, or AVIF (max 10 MB each). At most one image
            can be primary.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            multiple
            onChange={(e) => void handleFilePick(e)}
            className="hidden"
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            onChange={(e) => void handleReplaceFile(e)}
            className="hidden"
          />
          <Button
            variant="secondary"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            leftIcon={<ImagePlus className="w-3.5 h-3.5" />}
          >
            {uploading ? "Uploading..." : "Add Images"}
          </Button>
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {totalCount === 0 ? (
        <div className="rounded-xl border border-dashed border-edge-input bg-surface-subtle p-6 text-center text-[13px] text-ink-muted">
          No images selected yet. Click <strong>Add Images</strong> to attach
          product photos.
        </div>
      ) : productId ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {existingImages.map((img, index) => {
            const busy = busyImageId === img.id;
            return (
              <div
                key={img.id}
                className="rounded-xl border border-edge bg-surface-subtle p-3 space-y-2.5"
              >
                <div className="relative h-40 rounded-lg overflow-hidden bg-surface border border-edge">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.image_url}
                    alt={`Product image ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {img.is_primary && (
                    <Badge
                      variant="brand"
                      className="absolute top-2 left-2 bg-surface"
                    >
                      Primary
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy || index === 0}
                      onClick={() => void handleMoveExisting(index, -1)}
                      aria-label="Move image earlier"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy || index === existingImages.length - 1}
                      onClick={() => void handleMoveExisting(index, 1)}
                      aria-label="Move image later"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-1">
                    {!img.is_primary && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => void handleSetExistingPrimary(img.id)}
                        leftIcon={<Star className="w-3.5 h-3.5" />}
                      >
                        Primary
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy}
                      onClick={() => {
                        setReplacingImageId(img.id);
                        replaceInputRef.current?.click();
                      }}
                      aria-label="Replace image file"
                      title="Replace image file"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy}
                      onClick={() => void handleDeleteExisting(img.id)}
                      aria-label="Delete image"
                      title="Delete image"
                      className="text-danger-text"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {queuedImages.map((img, index) => (
            <div
              key={img.id}
              className="rounded-xl border border-edge bg-surface-subtle p-3 space-y-2.5"
            >
              <div className="relative h-40 rounded-lg overflow-hidden bg-surface border border-edge">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.previewUrl}
                  alt={img.file.name}
                  className="w-full h-full object-cover"
                />
                {img.isPrimary && (
                  <Badge
                    variant="brand"
                    className="absolute top-2 left-2 bg-surface"
                  >
                    Primary
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled={index === 0}
                    onClick={() => handleMoveQueued(index, -1)}
                    aria-label="Move image earlier"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled={index === queuedImages.length - 1}
                    onClick={() => handleMoveQueued(index, 1)}
                    aria-label="Move image later"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>

                <div className="flex items-center gap-1">
                  {!img.isPrimary && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSetQueuedPrimary(img.id)}
                      leftIcon={<Star className="w-3.5 h-3.5" />}
                    >
                      Primary
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleRemoveQueued(img.id)}
                    aria-label="Remove image"
                    className="text-danger-text"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

