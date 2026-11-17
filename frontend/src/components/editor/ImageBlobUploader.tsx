import * as React from 'react';
import { useUploadImageMutation } from '@/store/apiSlice';
import { UploadCloud, Image as ImageIcon, Loader2, X, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface ImageBlobUploaderProps {
  coverImageId?: string | null;
  coverImageUrl?: string | null;
  onChange: (imageId: string | null, imageUrl: string | null) => void;
  className?: string;
}

export const ImageBlobUploader: React.FC<ImageBlobUploaderProps> = ({
  coverImageId,
  coverImageUrl,
  onChange,
  className,
}) => {
  const [uploadImage, { isLoading }] = useUploadImageMutation();
  const [isDragOver, setIsDragOver] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Determine current image URL
  const currentPreviewUrl = coverImageUrl
    ? coverImageUrl.startsWith('http') || coverImageUrl.startsWith('/')
      ? coverImageUrl
      : `/api/v1/public/images/${coverImageUrl}`
    : coverImageId
    ? `/api/v1/public/images/${coverImageId}`
    : null;

  const handleFileProcess = async (file: File) => {
    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Invalid file format. Only JPEG, PNG, and WebP are supported.');
      return;
    }

    // Validate size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Image size must be under 5MB.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await uploadImage(formData).unwrap();
      toast.success('Cover image uploaded successfully!');
      onChange(res.imageId, res.imageUrl);
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Image upload failed. Please try again.';
      toast.error(errorMsg);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileProcess(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null, null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={`w-full ${className || ''}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleInputChange}
      />

      {currentPreviewUrl ? (
        <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-900 shadow-md aspect-video max-h-72 flex items-center justify-center">
          <img
            src={currentPreviewUrl}
            alt="Cover preview"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'https://placehold.co/800x450/e2e8f0/475569?text=Cover+Image';
            }}
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="gap-1.5"
            >
              <UploadCloud className="h-4 w-4" />
              Change Image
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleRemove}
              className="gap-1.5"
            >
              <X className="h-4 w-4" />
              Remove
            </Button>
          </div>
          <div className="absolute top-2 left-2 bg-emerald-600/90 text-white text-[11px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1 shadow">
            <CheckCircle2 className="h-3 w-3" />
            Cover Image Attached
          </div>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
            isDragOver
              ? 'border-red-500 bg-red-50/50'
              : 'border-gray-300 hover:border-red-400 hover:bg-gray-50'
          }`}
        >
          {isLoading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-red-600" />
              <p className="text-sm font-medium text-gray-700">Uploading cover image...</p>
            </div>
          ) : (
            <>
              <div className="mb-3 rounded-full bg-red-50 p-3 text-red-600">
                <UploadCloud className="h-8 w-8" />
              </div>
              <h4 className="text-sm font-semibold text-gray-800">
                Drag and drop your cover image here, or click to browse
              </h4>
              <p className="mt-1 text-xs text-gray-500">
                Supports JPG, PNG, WebP up to 5MB
              </p>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Recommended resolution: 1200 x 675 (16:9 ratio)</span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
