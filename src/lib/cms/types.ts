export type Status = "draft" | "published" | "archived";
export type Post = { id: string; slug: string; title: string; excerpt: string; category: string; body: string; published_on: string; status: Status; updated_at: string };
export type Picture = { /** When it was taken (YYYY-MM-DD), if the owner chose one: the only date visitors see. */ taken_on?:string|null; place_label?:string; latitude?:number|null; longitude?:number|null; id: string; title: string; english: string; alt: string; note: string; object_path: string; sort_order: number; status: Status; updated_at: string };
export type PictureWithPreview = Picture & { preview_url: string; /** A small copy for grids; equals preview_url when storage cannot resize. */ thumb_url?: string };
export type PostInput = Omit<Post, "id" | "updated_at">;
export type PictureInput = Pick<Picture, "title" | "english" | "alt" | "note" | "sort_order" | "status" | "place_label" | "latitude" | "longitude" | "taken_on">;
