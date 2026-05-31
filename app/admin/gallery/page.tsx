"use client";

import { useState, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Images, Crown, User, Plus, Trash2, Upload, Loader2,
  ImagePlus, FolderOpen, X, Check, AlertTriangle
} from "lucide-react";

/* ─── Types ─── */
interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
  is_active: boolean;
}

interface GalleryImage {
  _id: string;
  title: string;
  description?: string;
  cloudinary_url: string;
  cloudinary_thumbnail_url: string;
  category: string;
  order: number;
  is_active: boolean;
  created_at: string;
}

/* ─── API Helpers ─── */
async function fetchCategories(): Promise<Category[]> {
  const res = await fetch("/api/gallery/categories");
  const data = await res.json();
  return data.categories || [];
}

async function fetchImages(): Promise<GalleryImage[]> {
  const res = await fetch("/api/gallery?limit=200");
  const data = await res.json();
  return data.images || [];
}

/* ─── Section: Categories ─── */
function CategoriesSection() {
  const queryClient = useQueryClient();
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["gallery-categories"],
    queryFn: fetchCategories,
  });

  const addMutation = useMutation({
    mutationFn: async (payload: { name: string; description: string }) => {
      const res = await fetch("/api/gallery/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to add category");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery-categories"] });
      setNewName("");
      setNewDesc("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/gallery/categories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete category");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery-categories"] });
      setDeleteId(null);
    },
  });

  return (
    <div className="space-y-6">
      {/* Add Category */}
      <div className="rounded-2xl border border-border bg-muted/30 p-5">
        <h3 className="text-sm font-semibold text-foreground">Add New Category</h3>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Category name (e.g. Junk Removal)"
            className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Description (optional)"
            className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            onClick={() => {
              if (!newName.trim()) return;
              addMutation.mutate({ name: newName.trim(), description: newDesc.trim() });
            }}
            disabled={addMutation.isPending || !newName.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
          >
            {addMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add
          </button>
        </div>
        {addMutation.isError && (
          <p className="mt-2 text-xs text-destructive">{addMutation.error?.message || "Error adding category"}</p>
        )}
      </div>

      {/* Category List */}
      <div className="rounded-2xl border border-border bg-white p-5">
        <h3 className="text-sm font-semibold text-foreground">Existing Categories</h3>
        {isLoading && (
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading...
          </div>
        )}
        {!isLoading && (!categories || categories.length === 0) && (
          <p className="mt-4 text-sm text-muted-foreground">No categories yet. Add one above.</p>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {categories?.map((cat) => (
              <motion.div
                key={cat._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex items-center justify-between rounded-xl border border-border bg-muted/20 p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">{cat.name}</p>
                  {cat.description && <p className="text-xs text-muted-foreground">{cat.description}</p>}
                </div>
                <button
                  onClick={() => setDeleteId(cat._id)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Delete Confirm Dialog */}
      <AnimatePresence>
        {deleteId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setDeleteId(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            >
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-destructive/10">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <h3 className="mt-4 text-center text-lg font-semibold text-foreground">Delete Category?</h3>
              <p className="mt-2 text-center text-sm text-muted-foreground">
                This will remove the category. Images using it will remain but may not show under a filter.
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 rounded-xl border border-border bg-surface py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteMutation.mutate(deleteId)}
                  disabled={deleteMutation.isPending}
                  className="flex-1 rounded-xl bg-destructive py-2.5 text-sm font-semibold text-destructive-foreground transition hover:bg-destructive/90 disabled:opacity-50"
                >
                  {deleteMutation.isPending ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Section: Images ─── */
function ImagesSection() {
  const queryClient = useQueryClient();
  const [uploadCategory, setUploadCategory] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDesc, setUploadDesc] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleteImageId, setDeleteImageId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["gallery-categories"],
    queryFn: fetchCategories,
  });

  const { data: images, isLoading: imagesLoading } = useQuery<GalleryImage[]>({
    queryKey: ["gallery-images"],
    queryFn: fetchImages,
  });

  const uploadMutation = useMutation({
    mutationFn: async (payload: { file: string; title: string; description: string; category: string }) => {
      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Upload failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery-images"] });
      setUploadCategory("");
      setUploadTitle("");
      setUploadDesc("");
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
  });

  const deleteImageMutation = useMutation({
    mutationFn: async ({ id, password }: { id: string; password: string }) => {
      const res = await fetch(`/api/gallery/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm_password: password }),
      });
      if (!res.ok) throw new Error("Failed to delete image");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery-images"] });
      setDeleteImageId(null);
    },
  });

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleUpload = useCallback(() => {
    if (!previewUrl || !uploadCategory) return;
    uploadMutation.mutate({
      file: previewUrl,
      title: uploadTitle.trim() || "Untitled",
      description: uploadDesc.trim(),
      category: uploadCategory,
    });
  }, [previewUrl, uploadCategory, uploadTitle, uploadDesc, uploadMutation]);

  const activeCategories = categories?.filter((c) => c.is_active) || [];

  return (
    <div className="space-y-6">
      {/* Upload */}
      <div className="rounded-2xl border border-border bg-muted/30 p-5">
        <h3 className="text-sm font-semibold text-foreground">Upload New Image</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Category</label>
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">Select category</option>
              {activeCategories.map((c) => (
                <option key={c._id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Title</label>
            <input
              type="text"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
              placeholder="Image title"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
        <div className="mt-3">
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Description</label>
          <input
            type="text"
            value={uploadDesc}
            onChange={(e) => setUploadDesc(e.target.value)}
            placeholder="Short description"
            className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="mt-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background py-8 transition hover:border-primary/50 hover:bg-primary/5"
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="h-40 w-auto rounded-lg object-contain" />
            ) : (
              <>
                <ImagePlus className="h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">Click to select an image</p>
                <p className="text-xs text-muted-foreground/60">JPG, PNG, WebP up to 5MB</p>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={handleUpload}
            disabled={uploadMutation.isPending || !previewUrl || !uploadCategory}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
          >
            {uploadMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Upload Image
          </button>
          {previewUrl && (
            <button
              onClick={() => { setPreviewUrl(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-muted"
            >
              <X className="h-4 w-4" /> Clear
            </button>
          )}
        </div>
        {uploadMutation.isError && (
          <p className="mt-2 text-xs text-destructive">{uploadMutation.error?.message || "Upload failed"}</p>
        )}
      </div>

      {/* Image Grid */}
      <div className="rounded-2xl border border-border bg-white p-5">
        <h3 className="text-sm font-semibold text-foreground">
          Gallery Images <span className="ml-1 text-xs font-normal text-muted-foreground">({images?.length || 0})</span>
        </h3>
        {imagesLoading && (
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading images...
          </div>
        )}
        {!imagesLoading && (!images || images.length === 0) && (
          <div className="mt-8 text-center">
            <FolderOpen className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">No images uploaded yet.</p>
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images?.map((img) => (
            <div key={img._id} className="group relative overflow-hidden rounded-xl border border-border bg-muted/10">
              <img
                src={img.cloudinary_thumbnail_url || img.cloudinary_url}
                alt={img.title}
                className="h-40 w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 opacity-0 transition group-hover:opacity-100">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  {img.category}
                </span>
                <button
                  onClick={() => setDeleteImageId(img._id)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-destructive text-white transition hover:bg-destructive/90"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="border-t border-border p-2.5">
                <p className="truncate text-xs font-semibold text-foreground">{img.title}</p>
                <p className="truncate text-[10px] text-muted-foreground">{img.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Delete Image Confirm */}
      <AnimatePresence>
        {deleteImageId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setDeleteImageId(null)}
          >
            <DeleteImageDialog
              onCancel={() => setDeleteImageId(null)}
              onConfirm={(password) => deleteImageMutation.mutate({ id: deleteImageId, password })}
              isPending={deleteImageMutation.isPending}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DeleteImageDialog({
  onCancel,
  onConfirm,
  isPending,
}: {
  onCancel: () => void;
  onConfirm: (password: string) => void;
  isPending: boolean;
}) {
  const [password, setPassword] = useState("");
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0 }}
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
    >
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-destructive/10">
        <AlertTriangle className="h-6 w-6 text-destructive" />
      </div>
      <h3 className="mt-4 text-center text-lg font-semibold text-foreground">Delete Image?</h3>
      <p className="mt-2 text-center text-sm text-muted-foreground">This will permanently remove the image from Cloudinary and the database.</p>
      <div className="mt-4">
        <label className="block text-xs font-medium text-muted-foreground mb-1.5">Admin Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter admin password"
          className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
      <div className="mt-6 flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 rounded-xl border border-border bg-surface py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
        >
          Cancel
        </button>
        <button
          onClick={() => onConfirm(password)}
          disabled={isPending || !password}
          className="flex-1 rounded-xl bg-destructive py-2.5 text-sm font-semibold text-destructive-foreground transition hover:bg-destructive/90 disabled:opacity-50"
        >
          {isPending ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Delete"}
        </button>
      </div>
    </motion.div>
  );
}

/* ─── Main Page ─── */
export default function AdminGalleryPage() {
  const { data: session } = useSession();
  const [tab, setTab] = useState<"images" | "categories">("images");
  const displayName = session?.user?.name || "Admin";
  const displayEmail = (session?.user?.email as string) || "";

  return (
    <section className="relative min-h-screen overflow-hidden bg-white px-6 py-10 md:px-10">
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl text-foreground">Gallery</h1>
              <p className="text-xs text-muted-foreground">Manage site gallery images &amp; categories</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-muted">
                <User className="h-4 w-4 text-muted-foreground" />
              </span>
              <div className="text-right leading-tight">
                <p className="text-sm font-semibold text-foreground">{displayName}</p>
                {displayEmail && <p className="text-[10px] text-muted-foreground">{displayEmail}</p>}
              </div>
            </div>
            <Link href="/" className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted">View site</Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-2">
          <button
            onClick={() => setTab("images")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
              tab === "images"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-surface text-muted-foreground hover:bg-muted"
            }`}
          >
            <Images className="h-4 w-4" /> Images
          </button>
          <button
            onClick={() => setTab("categories")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
              tab === "categories"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-surface text-muted-foreground hover:bg-muted"
            }`}
          >
            <FolderOpen className="h-4 w-4" /> Categories
          </button>
        </div>

        <div className="mt-6">
          {tab === "images" ? <ImagesSection /> : <CategoriesSection />}
        </div>
      </div>
    </section>
  );
}
