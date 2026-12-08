"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, RefreshCw, Star, Trash2 } from "lucide-react";
import { Alert, Badge, Button, Card, CardTitle } from "@/components/ui";
import { validateProductImageFile } from "@/lib/validation";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import {
  useDeleteStagedProductImageMutation,
  useReplaceProductImageMutation,
  useUpdateProductImageMetadataMutation,
  useUploadStagedProductImageMutation,
} from "@/store/api/productsApi";
import type { ProductImage } from "@/types/api";

export interface ProductImagesSectionProps {
  productId?: string;
  images: ProductImage[];
  stagedImageIds: string[];
  onImagesChange: (images: ProductImage[], nextStagedIds: string[]) => void;
  onUploadingChange?: (uploading: boolean) => void;
}

/**
 * Uploads selected files immediately via POST /product-images/upload and manages image_ids for product save.
 */
export function ProductImagesSection({
  productId,
  images,
  stagedImageIds,
  onImagesChange,
  onUploadingChange,
}: ProductImagesSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingImageId, setReplacingImageId] = useState<string | null>(null);
  const [busyImageId, setBusyImageId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [uploadStagedImage, { isLoading: uploading }] =
    useUploadStagedProductImageMutation();
  const [deleteStagedImage] = useDeleteStagedProductImageMutation();
  const [replaceAttachedImage] = useReplaceProductImageMutation();
  const [updateAttachedMetadata] = useUpdateProductImageMetadataMutation();

  useEffect(() => {
    onUploadingChange?.(uploading);
  }, [uploading, onUploadingChange]);

  const stagedSet = new Set(stagedImageIds);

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

    let nextImages = [...images];
    let nextStaged = [...stagedImageIds];

    try {
      for (let i = 0; i < files.length; i++) {
        const hasPrimary = nextImages.some((img) => img.is_primary);
        const uploaded = await uploadStagedImage({
          file: files[i],
          displayOrder: nextImages.length,
          isPrimary: !hasPrimary,
        }).unwrap();
        nextImages = [...nextImages, uploaded];
        nextStaged = [...nextStaged, uploaded.id];
      }
      onImagesChange(nextImages, nextStaged);
    } catch (err) {
      onImagesChange(nextImages, nextStaged);
      setError(getRtkErrorMessage(err, "Failed to upload image."));
    }
  };

  const handleRemoveImage = async (img: ProductImage) => {
    setError(null);
    if (stagedSet.has(img.id)) {
      setBusyImageId(img.id);
      try {
        await deleteStagedImage(img.id).unwrap();
      } catch (err) {
        setError(getRtkErrorMessage(err, "Failed to remove uploaded image."));
        setBusyImageId(null);
        return;
      } finally {
        setBusyImageId(null);
      }
    }

    onImagesChange(
      images.filter((item) => item.id !== img.id),
      stagedImageIds.filter((id) => id !== img.id),
    );
  };

  const handleSetPrimary = async (imageId: string) => {
    if (!productId || stagedSet.has(imageId)) return;
    setError(null);
    setBusyImageId(imageId);
    try {
      await updateAttachedMetadata({
        productId,
        imageId,
        payload: { is_primary: true },
      }).unwrap();
      onImagesChange(
        images.map((img) => ({ ...img, is_primary: img.id === imageId })),
        stagedImageIds,
      );
    } catch (err) {
      setError(getRtkErrorMessage(err, "Failed to update primary image."));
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
      const updated = await replaceAttachedImage({
        productId,
        imageId: targetId,
        file,
      }).unwrap();
      onImagesChange(
        images.map((img) => (img.id === targetId ? updated : img)),
        stagedImageIds,
      );
    } catch (err) {
      setError(getRtkErrorMessage(err, "Failed to replace image."));
    } finally {
      setBusyImageId(null);
    }
  };

  return (
    <Card className="mt-5 px-7 py-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>Product Images</CardTitle>
          <p className="text-[12.5px] text-ink-muted mt-0.5">
            JPEG, PNG, WebP, GIF, or AVIF (max 10 MB each). Images upload
            immediately on selection and attach on save.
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

      {images.length === 0 ? (
        <div className="rounded-xl border border-dashed border-edge-input bg-surface-subtle p-6 text-center text-[13px] text-ink-muted">
          No images uploaded yet. Click <strong>Add Images</strong> to upload
          product photos.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((img, index) => {
            const busy = busyImageId === img.id;
            const isStaged = stagedSet.has(img.id);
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
                  <span className="text-[11.5px] text-ink-muted font-mono">
                    #{index + 1}
                    {isStaged ? " · staged" : ""}
                  </span>

                  <div className="flex items-center gap-1">
                    {productId && !isStaged && !img.is_primary && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => void handleSetPrimary(img.id)}
                        leftIcon={<Star className="w-3.5 h-3.5" />}
                      >
                        Primary
                      </Button>
                    )}
                    {productId && !isStaged && (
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
                    )}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy}
                      onClick={() => void handleRemoveImage(img)}
                      aria-label="Remove image"
                      title="Remove image"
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
      )}
    </Card>
  );
}
