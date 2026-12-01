export type PhotoSource = { w: number; file: string };

export type Photo = {
  src: string;
  sources: PhotoSource[];
  width: number;
  height: number;
  alt: string;
};

export type Category = {
  slug: string;
  folder: string;
  title: string;
  kind: string;
  year: string | null;
  period: string | null;
  place: string | null;
  audience: string | null;
  blurb: string;
  photoCount: number;
  photos: Photo[];
  duplicateOf: string | null;
  needsRealPhotos: boolean;
};

export type GalleryData = {
  generatedAt: string;
  categoryCount: number;
  totalPhotos: number;
  categories: Category[];
};
