
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";

type Attachment = {
  id: number;
  material_id: number;
  file_name: string;
  file_url: string;
  file_path: string;
  file_type: string;
  file_size: number;
};

type Resource = {
  id: number;
  subchapter_id: number;
  title: string;
  description: string | null;
  resource_type: string;
  content: string | null;
  file_name: string | null;
  file_url: string | null;
  file_path: string | null;
};

type Subchapter = {
  id: number;
  chapter_id: number;
  title: string;
  description: string | null;
  content: string | null;
  subchapter_order: number;
  resources: Resource[];
};

type Chapter = {
  id: number;
  material_id: number;
  title: string;
  description: string | null;
  chapter_order: number;
  subchapters: Subchapter[];
};

type Material = {
  id: number;
  teacher_id: string;
  title: string;
  description: string;
  content: string;
  subject: string;
  created_at: string;
  attachments: Attachment[];
};

const ACCEPTED_FILES =
  ".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov";

const RESOURCE_TYPES = [
  { value: "lkpd", label: "LKPD" },
  { value: "reading", label: "Bahan Bacaan" },
  { value: "video", label: "Video Pembelajaran" },
  { value: "image", label: "Gambar" },
  { value: "document", label: "Dokumen" },
  { value: "link", label: "Tautan Eksternal" },
  { value: "other", label: "Lainnya" },
];

const inputClass =
  "w-full rounded-2xl border border-[#e9e1f5] bg-[#fcfaff] px-4 py-3 text-sm text-[#30264b] outline-none transition placeholder:text-[#b2a8c1] focus:border-[#a88bdd] focus:bg-white focus:ring-4 focus:ring-purple-100";

const labelClass = "mb-2 block text-sm font-bold text-[#514568]";

const saveButtonClass =
  "inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-[#7955c8] to-[#a47cdb] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-purple-100 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60";

const cancelButtonClass =
  "inline-flex items-center justify-center rounded-2xl border border-[#eee7f8] bg-white px-5 py-3 text-sm font-semibold text-[#786d89] transition hover:bg-[#f8f5ff]";

function formatFileSize(bytes: number) {
  if (!bytes) return "Ukuran tidak diketahui";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(type: string) {
  if (type.startsWith("image/")) return "🖼️";
  if (type.startsWith("video/")) return "🎬";
  if (type.includes("pdf")) return "📕";
  if (type.includes("word")) return "📘";
  if (type.includes("presentation")) return "📊";
  return "📎";
}

function resourceLabel(type: string) {
  return RESOURCE_TYPES.find((item) => item.value === type)?.label || "Sumber Belajar";
}

export default function TeacherMaterialsPage() {
  const router = useRouter();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resourceFileRef = useRef<HTMLInputElement>(null);

  const [materials, setMaterials] = useState<Material[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);

  const [chapterTitle, setChapterTitle] = useState("");
  const [chapterDescription, setChapterDescription] = useState("");
  const [editingChapterId, setEditingChapterId] = useState<number | null>(null);

  const [subchapterTitle, setSubchapterTitle] = useState("");
  const [subchapterDescription, setSubchapterDescription] = useState("");
  const [subchapterContent, setSubchapterContent] = useState("");
  const [editingSubchapterId, setEditingSubchapterId] = useState<number | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<number | null>(null);

  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceDescription, setResourceDescription] = useState("");
  const [resourceType, setResourceType] = useState("lkpd");
  const [resourceContent, setResourceContent] = useState("");
  const [resourceFile, setResourceFile] = useState<File | null>(null);
  const [activeSubchapterId, setActiveSubchapterId] = useState<number | null>(null);
  const [editingResourceId, setEditingResourceId] = useState<number | null>(null);

  const [showMaterialForm, setShowMaterialForm] = useState(false);
  const [showChapterForm, setShowChapterForm] = useState(false);
  const [showSubchapterForm, setShowSubchapterForm] = useState(false);
  const [showResourceForm, setShowResourceForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  async function handleLogout() {
    await supabase.auth.signOut();
    localStorage.removeItem("nexora_teacher_preview");
    router.replace("/login");
  }

  function notify(text: string, type: "success" | "error" = "success") {
    setMessage(text);
    setMessageType(type);
  }

  async function fetchMaterials() {
    setLoading(true);

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      notify("Sesi login tidak ditemukan.", "error");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("materials")
      .select("*")
      .eq("teacher_id", authData.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      notify("Gagal mengambil materi: " + error.message, "error");
      setLoading(false);
      return;
    }

    const rows = data || [];

    if (rows.length === 0) {
      setMaterials([]);
      setSelectedMaterial(null);
      setChapters([]);
      setLoading(false);
      return;
    }

    const ids = rows.map((item) => item.id);

    const { data: attachmentData, error: attachmentError } = await supabase
      .from("material_attachments")
      .select("*")
      .in("material_id", ids);

    if (attachmentError) {
      notify("Lampiran gagal dimuat: " + attachmentError.message, "error");
    }

    const combined = rows.map((item) => ({
      ...item,
      attachments: (attachmentData || []).filter(
        (attachment) => attachment.material_id === item.id
      ),
    })) as Material[];

    setMaterials(combined);

    if (selectedMaterial) {
      const updated = combined.find((item) => item.id === selectedMaterial.id);
      if (updated) setSelectedMaterial(updated);
    }

    setLoading(false);
  }

  async function fetchStructure(materialId: number) {
    const { data: chapterData, error: chapterError } = await supabase
      .from("material_chapters")
      .select("*")
      .eq("material_id", materialId)
      .order("chapter_order", { ascending: true });

    if (chapterError) {
      notify("Gagal memuat bab: " + chapterError.message, "error");
      return;
    }

    const chapterRows = chapterData || [];

    if (chapterRows.length === 0) {
      setChapters([]);
      return;
    }

    const chapterIds = chapterRows.map((item) => item.id);

    const { data: subchapterData, error: subchapterError } = await supabase
      .from("material_subchapters")
      .select("*")
      .in("chapter_id", chapterIds)
      .order("subchapter_order", { ascending: true });

    if (subchapterError) {
      notify("Gagal memuat subbab: " + subchapterError.message, "error");
      return;
    }

    const subchapterRows = subchapterData || [];
    const subchapterIds = subchapterRows.map((item) => item.id);

    let resourceRows: Resource[] = [];

    if (subchapterIds.length > 0) {
      const { data, error } = await supabase
        .from("learning_resources")
        .select("*")
        .in("subchapter_id", subchapterIds)
        .order("created_at", { ascending: true });

      if (error) {
        notify("Gagal memuat sumber belajar: " + error.message, "error");
        return;
      }

      resourceRows = (data || []) as Resource[];
    }

    const combined = chapterRows.map((chapter) => ({
      ...chapter,
      subchapters: subchapterRows
        .filter((sub) => sub.chapter_id === chapter.id)
        .map((sub) => ({
          ...sub,
          resources: resourceRows.filter(
            (resource) => resource.subchapter_id === sub.id
          ),
        })),
    })) as Chapter[];

    setChapters(combined);
  }

  useEffect(() => {
    fetchMaterials();
  }, []);

  useEffect(() => {
    if (selectedMaterial) {
      fetchStructure(selectedMaterial.id);
    }
  }, [selectedMaterial?.id]);

  function resetMaterialForm() {
    setTitle("");
    setDescription("");
    setContent("");
    setFiles([]);
    setEditingMaterial(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function resetChapterForm() {
    setChapterTitle("");
    setChapterDescription("");
    setEditingChapterId(null);
    setShowChapterForm(false);
  }

  function resetSubchapterForm() {
    setSubchapterTitle("");
    setSubchapterDescription("");
    setSubchapterContent("");
    setEditingSubchapterId(null);
    setShowSubchapterForm(false);
  }

  function resetResourceForm() {
    setResourceTitle("");
    setResourceDescription("");
    setResourceType("lkpd");
    setResourceContent("");
    setResourceFile(null);
    setEditingResourceId(null);
    setShowResourceForm(false);
    if (resourceFileRef.current) resourceFileRef.current.value = "";
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || []);
    const valid = selected.filter((file) => {
      if (file.size > 100 * 1024 * 1024) {
        notify(`File ${file.name} melebihi batas 100 MB.`, "error");
        return false;
      }
      return true;
    });

    setFiles((previous) => [...previous, ...valid]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function uploadMaterialFiles(
    userId: string,
    materialId: number,
    selectedFiles: File[]
  ) {
    const paths: string[] = [];
    const rows = [];

    try {
      for (const file of selectedFiles) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${userId}/${materialId}/${Date.now()}-${safeName}`;

        const { error } = await supabase.storage
          .from("materials-files")
          .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type || "application/octet-stream",
          });

        if (error) throw error;
        paths.push(path);

        const { data } = supabase.storage
          .from("materials-files")
          .getPublicUrl(path);

        rows.push({
          material_id: materialId,
          teacher_id: userId,
          file_name: file.name,
          file_url: data.publicUrl,
          file_path: path,
          file_type: file.type,
          file_size: file.size,
        });
      }

      if (rows.length > 0) {
        const { error } = await supabase
          .from("material_attachments")
          .insert(rows);

        if (error) throw error;
      }
    } catch (error) {
      if (paths.length > 0) {
        await supabase.storage.from("materials-files").remove(paths);
      }
      throw error;
    }
  }

  async function saveMaterial(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!title.trim() || !description.trim()) {
      notify("Judul dan deskripsi materi wajib diisi.", "error");
      return;
    }

    if (
      !content.trim() &&
      files.length === 0 &&
      (!editingMaterial || editingMaterial.attachments.length === 0)
    ) {
      notify("Isi materi atau unggah minimal satu file.", "error");
      return;
    }

    setSaving(true);
    let newId: number | null = null;

    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Silakan login kembali.");

      if (editingMaterial) {
        const { error } = await supabase
          .from("materials")
          .update({
            title: title.trim(),
            description: description.trim(),
            content: content.trim(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingMaterial.id)
          .eq("teacher_id", auth.user.id);

        if (error) throw error;

        await uploadMaterialFiles(auth.user.id, editingMaterial.id, files);
        notify("Materi berhasil diperbarui.");
      } else {
        const { data, error } = await supabase
          .from("materials")
          .insert({
            teacher_id: auth.user.id,
            title: title.trim(),
            description: description.trim(),
            content: content.trim(),
            subject: "Fisika",
          })
          .select()
          .single();

        if (error) throw error;
        newId = data.id;

        await uploadMaterialFiles(auth.user.id, data.id, files);
        notify("Materi berhasil ditambahkan.");
      }

      resetMaterialForm();
      setShowMaterialForm(false);
      await fetchMaterials();
    } catch (error) {
      if (newId !== null) {
        await supabase.from("materials").delete().eq("id", newId);
      }

      notify(
        "Gagal menyimpan materi: " +
          (error instanceof Error ? error.message : "Kesalahan tidak diketahui."),
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditMaterial(item: Material) {
    setEditingMaterial(item);
    setTitle(item.title);
    setDescription(item.description || "");
    setContent(item.content || "");
    setFiles([]);
    setShowMaterialForm(true);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteMaterial(item: Material) {
    if (!window.confirm(`Hapus materi "${item.title}" beserta seluruh bab dan isinya?`)) return;

    try {
      const paths = item.attachments.map((attachment) => attachment.file_path);

      if (paths.length > 0) {
        const { error } = await supabase.storage
          .from("materials-files")
          .remove(paths);

        if (error) throw error;
      }

      const { error } = await supabase
        .from("materials")
        .delete()
        .eq("id", item.id);

      if (error) throw error;

      if (selectedMaterial?.id === item.id) {
        setSelectedMaterial(null);
        setChapters([]);
      }

      notify("Materi dan seluruh babnya berhasil dihapus.");
      await fetchMaterials();
    } catch (error) {
      notify(
        "Gagal menghapus materi: " +
          (error instanceof Error ? error.message : "Kesalahan tidak diketahui."),
        "error"
      );
    }
  }

  async function saveChapter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    if (!selectedMaterial) {
      notify("Pilih materi terlebih dahulu.", "error");
      return;
    }

    if (!chapterTitle.trim()) {
      notify("Judul bab wajib diisi.", "error");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user) throw new Error("Sesi login tidak ditemukan.");

      const payload = {
        title: chapterTitle.trim(),
        description: chapterDescription.trim() || null,
      };

      if (editingChapterId !== null) {
        const { data, error } = await supabase
          .from("material_chapters")
          .update({
            ...payload,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingChapterId)
          .eq("material_id", selectedMaterial.id)
          .select()
          .single();

        if (error) throw error;
        if (!data) throw new Error("Data bab tidak berhasil diperbarui.");
      } else {
        const nextOrder =
          chapters.length > 0
            ? Math.max(...chapters.map((item) => item.chapter_order || 0)) + 1
            : 1;

        const { data, error } = await supabase
          .from("material_chapters")
          .insert({
            ...payload,
            material_id: selectedMaterial.id,
            chapter_order: nextOrder,
          })
          .select()
          .single();

        if (error) throw error;
        if (!data) throw new Error("Data bab tidak berhasil disimpan.");
      }

      await fetchStructure(selectedMaterial.id);
      resetChapterForm();
      notify(
        editingChapterId !== null
          ? "Bab berhasil diperbarui."
          : "Bab berhasil ditambahkan."
      );
    } catch (error) {
      notify(
        "Gagal menyimpan bab: " +
          (error instanceof Error ? error.message : "Kesalahan tidak diketahui."),
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditChapter(chapter: Chapter) {
    setEditingChapterId(chapter.id);
    setChapterTitle(chapter.title);
    setChapterDescription(chapter.description || "");
    setShowChapterForm(true);
    setMessage("");
  }

  async function deleteChapter(chapter: Chapter) {
    if (!window.confirm(`Hapus "${chapter.title}" beserta seluruh subbab dan sumber belajarnya?`)) return;

    const { error } = await supabase
      .from("material_chapters")
      .delete()
      .eq("id", chapter.id);

    if (error) {
      notify("Gagal menghapus bab: " + error.message, "error");
      return;
    }

    if (selectedMaterial) await fetchStructure(selectedMaterial.id);
    notify("Bab beserta seluruh isinya berhasil dihapus.");
  }

  async function moveChapter(chapter: Chapter, direction: -1 | 1) {
    const index = chapters.findIndex((item) => item.id === chapter.id);
    const target = chapters[index + direction];
    if (!target) return;

    const first = await supabase
      .from("material_chapters")
      .update({ chapter_order: target.chapter_order })
      .eq("id", chapter.id);

    const second = await supabase
      .from("material_chapters")
      .update({ chapter_order: chapter.chapter_order })
      .eq("id", target.id);

    if (first.error || second.error) {
      notify("Gagal mengubah urutan bab.", "error");
    } else if (selectedMaterial) {
      await fetchStructure(selectedMaterial.id);
    }
  }

  async function saveSubchapter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    if (activeChapterId === null) {
      notify("Pilih bab terlebih dahulu.", "error");
      return;
    }

    if (!subchapterTitle.trim()) {
      notify("Judul subbab wajib diisi.", "error");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user) throw new Error("Sesi login tidak ditemukan.");

      const chapter = chapters.find((item) => item.id === activeChapterId);

      if (!chapter) throw new Error("Bab tidak ditemukan.");

      const payload = {
        title: subchapterTitle.trim(),
        description: subchapterDescription.trim() || null,
        content: subchapterContent.trim() || null,
      };

      if (editingSubchapterId !== null) {
        const { data, error } = await supabase
          .from("material_subchapters")
          .update({
            ...payload,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingSubchapterId)
          .eq("chapter_id", activeChapterId)
          .select()
          .single();

        if (error) throw error;
        if (!data) throw new Error("Data subbab tidak berhasil diperbarui.");
      } else {
        const nextOrder =
          chapter.subchapters.length > 0
            ? Math.max(
                ...chapter.subchapters.map((item) => item.subchapter_order || 0)
              ) + 1
            : 1;

        const { data, error } = await supabase
          .from("material_subchapters")
          .insert({
            ...payload,
            chapter_id: activeChapterId,
            subchapter_order: nextOrder,
          })
          .select()
          .single();

        if (error) throw error;
        if (!data) throw new Error("Data subbab tidak berhasil disimpan.");
      }

      await fetchStructure(selectedMaterial!.id);
      resetSubchapterForm();

      notify(
        editingSubchapterId !== null
          ? "Subbab berhasil diperbarui."
          : "Subbab berhasil ditambahkan."
      );
    } catch (error) {
      notify(
        "Gagal menyimpan subbab: " +
          (error instanceof Error ? error.message : "Kesalahan tidak diketahui."),
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditSubchapter(chapterId: number, subchapter: Subchapter) {
    setActiveChapterId(chapterId);
    setEditingSubchapterId(subchapter.id);
    setSubchapterTitle(subchapter.title);
    setSubchapterDescription(subchapter.description || "");
    setSubchapterContent(subchapter.content || "");
    setShowSubchapterForm(true);
    setMessage("");
  }

  async function deleteSubchapter(subchapter: Subchapter) {
    if (!window.confirm(`Hapus subbab "${subchapter.title}" beserta sumber belajarnya?`)) return;

    const { error } = await supabase
      .from("material_subchapters")
      .delete()
      .eq("id", subchapter.id);

    if (error) {
      notify("Gagal menghapus subbab: " + error.message, "error");
      return;
    }

    if (selectedMaterial) await fetchStructure(selectedMaterial.id);
    notify("Subbab berhasil dihapus.");
  }

  async function moveSubchapter(
    chapter: Chapter,
    subchapter: Subchapter,
    direction: -1 | 1
  ) {
    const index = chapter.subchapters.findIndex((item) => item.id === subchapter.id);
    const target = chapter.subchapters[index + direction];
    if (!target) return;

    const first = await supabase
      .from("material_subchapters")
      .update({ subchapter_order: target.subchapter_order })
      .eq("id", subchapter.id);

    const second = await supabase
      .from("material_subchapters")
      .update({ subchapter_order: subchapter.subchapter_order })
      .eq("id", target.id);

    if (first.error || second.error) {
      notify("Gagal mengubah urutan subbab.", "error");
    } else if (selectedMaterial) {
      await fetchStructure(selectedMaterial.id);
    }
  }

  function startAddResource(subchapterId: number) {
    resetResourceForm();
    setActiveSubchapterId(subchapterId);
    setShowResourceForm(true);
  }

  function startEditResource(resource: Resource) {
    setActiveSubchapterId(resource.subchapter_id);
    setEditingResourceId(resource.id);
    setResourceTitle(resource.title);
    setResourceDescription(resource.description || "");
    setResourceType(resource.resource_type);
    setResourceContent(resource.content || "");
    setResourceFile(null);
    setShowResourceForm(true);
  }

  async function saveResource(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (activeSubchapterId === null || !resourceTitle.trim()) {
      notify("Judul sumber belajar wajib diisi.", "error");
      return;
    }

    if (!editingResourceId && !resourceFile && !resourceContent.trim()) {
      notify("Tambahkan file atau isi/tautan sumber belajar.", "error");
      return;
    }

    setSaving(true);
    let uploadedPath: string | null = null;

    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Silakan login kembali.");

      let fileUrl: string | null = null;
      let fileName: string | null = null;

      if (resourceFile) {
        if (resourceFile.size > 100 * 1024 * 1024) {
          throw new Error("Ukuran file maksimal 100 MB.");
        }

        const safeName = resourceFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        uploadedPath = `${auth.user.id}/resources/${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("materials-files")
          .upload(uploadedPath, resourceFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: resourceFile.type || "application/octet-stream",
          });

        if (uploadError) throw uploadError;

        fileUrl = supabase.storage
          .from("materials-files")
          .getPublicUrl(uploadedPath).data.publicUrl;

        fileName = resourceFile.name;
      }

      const payload: Record<string, unknown> = {
        title: resourceTitle.trim(),
        description: resourceDescription.trim() || null,
        resource_type: resourceType,
        content: resourceContent.trim() || null,
        updated_at: new Date().toISOString(),
      };

      if (uploadedPath && fileUrl) {
        payload.file_path = uploadedPath;
        payload.file_url = fileUrl;
        payload.file_name = fileName;
      }

      let error;

      if (editingResourceId !== null) {
        ({ error } = await supabase
          .from("learning_resources")
          .update(payload)
          .eq("id", editingResourceId));
      } else {
        ({ error } = await supabase
          .from("learning_resources")
          .insert({
            ...payload,
            subchapter_id: activeSubchapterId,
          }));
      }

      if (error) throw error;

      resetResourceForm();

      if (selectedMaterial) {
        await fetchStructure(selectedMaterial.id);
      }

      notify("Sumber belajar berhasil disimpan.");
    } catch (error) {
      if (uploadedPath) {
        await supabase.storage.from("materials-files").remove([uploadedPath]);
      }

      notify(
        "Gagal menyimpan sumber belajar: " +
          (error instanceof Error ? error.message : "Kesalahan tidak diketahui."),
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteResource(resource: Resource) {
    if (!window.confirm(`Hapus sumber belajar "${resource.title}"?`)) return;

    try {
      if (resource.file_path) {
        const { error } = await supabase.storage
          .from("materials-files")
          .remove([resource.file_path]);

        if (error) throw error;
      }

      const { error } = await supabase
        .from("learning_resources")
        .delete()
        .eq("id", resource.id);

      if (error) throw error;

      if (selectedMaterial) await fetchStructure(selectedMaterial.id);
      notify("Sumber belajar berhasil dihapus.");
    } catch (error) {
      notify(
        "Gagal menghapus sumber belajar: " +
          (error instanceof Error ? error.message : "Kesalahan tidak diketahui."),
        "error"
      );
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-[#30264b]">
      {/* SIDEBAR TETAP MENGGUNAKAN KOMPONEN ASLI */}
      <TeacherSidebar onLogout={handleLogout} />

      {/* AREA KANAN */}
      <section className="min-h-screen min-w-0 p-4 sm:p-6 xl:p-9 md:ml-64">
        {/* HERO */}
        <div className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-6 text-white shadow-xl shadow-purple-200/50 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-pink-200/10" />
          <div className="pointer-events-none absolute right-10 top-8 text-4xl opacity-30">✦</div>
          <div className="pointer-events-none absolute bottom-8 right-1/4 text-2xl opacity-30">✧</div>

          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-semibold text-white/90 backdrop-blur-sm">
                <span>📚</span>
                <span>TEACHER SPACE · PEMBELAJARAN</span>
              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                Kelola Materi Pembelajaran
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-white/85 sm:text-base">
                Susun materi Fisika, atur bab dan subbab, serta lengkapi
                pembelajaran dengan LKPD dan berbagai sumber belajar.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                resetMaterialForm();
                setShowMaterialForm(!showMaterialForm);
                setMessage("");
              }}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-sm font-extrabold text-[#7652bd] shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
            >
              <span className="text-lg">＋</span>
              Tambah Materi
            </button>
          </div>
        </div>

        {/* BREADCRUMB */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-[#a397b5]">Teacher Space</span>
          <span className="text-[#c7bad8]">/</span>
          <span className="font-bold text-[#7955c8]">Kelola Materi</span>
        </div>

        {/* NOTIFIKASI */}
        {message && (
          <div
            className={`mb-6 flex items-start gap-3 rounded-2xl border p-4 text-sm shadow-sm ${
              messageType === "error"
                ? "border-red-200 bg-red-50 text-red-600"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            <span className="text-lg">{messageType === "error" ? "⚠️" : "✓"}</span>
            <p className="font-medium">{message}</p>
          </div>
        )}

        {/* FORM MATERI */}
        {showMaterialForm && (
          <form
            onSubmit={saveMaterial}
            className="mb-8 overflow-hidden rounded-[28px] border border-[#eee7f8] bg-white shadow-lg shadow-purple-100/40"
          >
            <div className="border-b border-[#f0eaf8] bg-gradient-to-r from-[#f5efff] via-[#fff5fa] to-[#f0f8ff] px-6 py-5 sm:px-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                  {editingMaterial ? "✏️" : "📚"}
                </div>
                <div>
                  <h2 className="text-xl font-black text-[#30264b]">
                    {editingMaterial ? "Edit Materi" : "Tambah Materi Baru"}
                  </h2>
                  <p className="mt-1 text-xs text-[#968ba6]">
                    Lengkapi informasi materi pembelajaran di bawah ini.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-6 sm:p-8">
              <div>
                <label className={labelClass}>Judul Materi *</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="Contoh: Listrik Dinamis"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Deskripsi *</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={3}
                  placeholder="Tuliskan deskripsi singkat materi pembelajaran..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Isi Pengantar Materi</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={5}
                  placeholder="Tuliskan pengantar atau gambaran umum materi..."
                  className={inputClass}
                />
              </div>

              {editingMaterial && editingMaterial.attachments.length > 0 && (
                <div className="rounded-2xl border border-[#eee7f8] bg-[#fcfaff] p-4">
                  <p className="mb-3 text-sm font-bold text-[#514568]">
                    📎 Lampiran Saat Ini
                  </p>
                  <div className="space-y-2">
                    {editingMaterial.attachments.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-xl bg-white p-3"
                      >
                        <span className="text-xl">{getFileIcon(item.file_type || "")}</span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#514568]">
                          {item.file_name}
                        </span>
                        <a
                          href={item.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-[#f1eaff] px-3 py-2 text-xs font-bold text-[#7955c8]"
                        >
                          Buka
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className={labelClass}>Lampiran Materi</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept={ACCEPTED_FILES}
                  onChange={handleFileChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-2xl border-2 border-dashed border-[#cdbbef] bg-gradient-to-br from-[#faf7ff] to-[#fff8fc] px-5 py-8 text-center transition hover:border-[#a88bdd] hover:bg-[#f7f1ff]"
                >
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                    ☁️
                  </span>
                  <span className="mt-3 block font-extrabold text-[#7955c8]">
                    Pilih File dari Perangkat
                  </span>
                  <span className="mt-1 block text-xs text-[#a397b5]">
                    PDF, Word, PPT, gambar, dan video. Maksimal 100 MB per file.
                  </span>
                </button>

                {files.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {files.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center gap-3 rounded-xl border border-[#eee7f8] bg-white p-3"
                      >
                        <span className="text-xl">{getFileIcon(file.type)}</span>
                        <span className="min-w-0 flex-1 truncate text-sm text-[#514568]">
                          {file.name} · {formatFileSize(file.size)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setFiles((old) => old.filter((_, i) => i !== index))
                          }
                          className="rounded-lg px-3 py-2 text-xs font-bold text-red-500 hover:bg-red-50"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-[#f0eaf8] bg-[#fcfaff] px-6 py-5 sm:px-8">
              <button type="submit" disabled={saving} className={saveButtonClass}>
                {saving
                  ? "Menyimpan..."
                  : editingMaterial
                    ? "💾 Simpan Perubahan"
                    : "💾 Simpan Materi"}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMaterialForm();
                  setShowMaterialForm(false);
                }}
                className={cancelButtonClass}
              >
                Batal
              </button>
            </div>
          </form>
        )}

        {/* STATISTIK */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="relative overflow-hidden rounded-[26px] border border-[#e9e0fa] bg-gradient-to-br from-[#f1eaff] to-white p-6 shadow-sm">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-[#d8c6ff]/30" />
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#8979a4]">Total Materi</p>
                <p className="mt-2 text-4xl font-black text-[#8060c8]">
                  {materials.length}
                </p>
                <p className="mt-1 text-xs text-[#a397b5]">Materi pembelajaran</p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                📚
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[26px] border border-[#f4dfeb] bg-gradient-to-br from-[#fff0f6] to-white p-6 shadow-sm">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-[#f6cde0]/30" />
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#a17d91]">Total Bab</p>
                <p className="mt-2 text-4xl font-black text-[#d477a1]">
                  {chapters.length}
                </p>
                <p className="mt-1 text-xs text-[#b69aaa]">Dalam materi terpilih</p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                📖
              </div>
            </div>
          </div>
        </div>

        {/* DAFTAR MATERI DAN STRUKTUR */}
        <div className="grid items-start gap-6 xl:grid-cols-[330px_minmax(0,1fr)]">
          {/* KOLOM DAFTAR MATERI */}
          <div className="rounded-[28px] border border-[#eee7f8] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-[#30264b]">Daftar Materi</h2>
                <p className="mt-1 text-xs text-[#a397b5]">
                  Pilih materi untuk mengelola isinya
                </p>
              </div>
              <span className="rounded-xl bg-[#f1eaff] px-3 py-2 text-xs font-extrabold text-[#7955c8]">
                {materials.length}
              </span>
            </div>

            {loading ? (
              <div className="rounded-2xl bg-[#faf8ff] p-8 text-center">
                <span className="text-3xl">⏳</span>
                <p className="mt-3 text-sm font-medium text-[#968ba6]">
                  Memuat materi...
                </p>
              </div>
            ) : materials.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-[#e5d9f5] bg-[#fcfaff] p-7 text-center">
                <span className="text-4xl">📚</span>
                <p className="mt-3 font-bold text-[#514568]">Belum ada materi</p>
                <p className="mt-2 text-xs leading-5 text-[#a397b5]">
                  Tambahkan materi untuk mulai membuat bab dan subbab.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {materials.map((item) => (
                  <article
                    key={item.id}
                    className={`rounded-2xl border p-4 transition ${
                      selectedMaterial?.id === item.id
                        ? "border-[#a88bdd] bg-gradient-to-br from-[#f7f1ff] to-white shadow-md shadow-purple-100"
                        : "border-[#eee7f8] bg-white hover:border-[#d8c7f1] hover:bg-[#fdfbff]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMaterial(item);
                        setShowChapterForm(false);
                        setShowSubchapterForm(false);
                        setShowResourceForm(false);
                      }}
                      className="w-full text-left"
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="rounded-lg bg-[#eee6ff] px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-[#7955c8]">
                          MATERI FISIKA
                        </span>
                        {selectedMaterial?.id === item.id && (
                          <span className="text-xs font-bold text-[#7955c8]">
                            ✓ Dipilih
                          </span>
                        )}
                      </div>

                      <h3 className="font-extrabold leading-5 text-[#30264b]">
                        {item.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#968ba6]">
                        {item.description}
                      </p>
                      <div className="mt-3 flex items-center gap-2 text-xs text-[#a397b5]">
                        <span>📎</span>
                        {item.attachments.length} lampiran
                      </div>
                    </button>

                    <div className="mt-4 flex gap-2 border-t border-[#eee7f8] pt-3">
                      <button
                        type="button"
                        onClick={() => startEditMaterial(item)}
                        className="flex-1 rounded-xl bg-[#f1eaff] px-3 py-2 text-xs font-bold text-[#7955c8] transition hover:bg-[#e8ddff]"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMaterial(item)}
                        className="flex-1 rounded-xl bg-[#fff0f2] px-3 py-2 text-xs font-bold text-[#dc6475] transition hover:bg-[#ffe3e8]"
                      >
                        🗑 Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* KOLOM DETAIL MATERI */}
          <div className="min-w-0">
            {!selectedMaterial ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-[#dfd2f2] bg-white/80 p-8 text-center shadow-sm">
                <div className="flex h-20 w-20 items-center justify-center rounded-[28px] bg-gradient-to-br from-[#eee6ff] to-[#fff0f6] text-4xl">
                  🗂️
                </div>
                <h2 className="mt-5 text-xl font-black text-[#514568]">
                  Pilih Materi Pembelajaran
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-[#a397b5]">
                  Pilih salah satu materi di sebelah kiri untuk mengatur bab,
                  subbab, isi pembelajaran, dan sumber belajar.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-[28px] border border-[#eee7f8] bg-white shadow-sm">
                {/* HEADER DETAIL */}
                <div className="border-b border-[#eee7f8] bg-gradient-to-r from-[#f3edff] via-[#fff5fa] to-[#eef8ff] p-5 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <span className="inline-flex rounded-full bg-white px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-[#8c6acb] shadow-sm">
                        STRUKTUR PEMBELAJARAN
                      </span>
                      <h2 className="mt-3 break-words text-2xl font-black text-[#30264b]">
                        {selectedMaterial.title}
                      </h2>
                      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#897d99]">
                        {selectedMaterial.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        resetChapterForm();
                        setShowChapterForm(true);
                        setMessage("");
                      }}
                      className="shrink-0 rounded-2xl bg-gradient-to-r from-[#7955c8] to-[#a47cdb] px-4 py-3 text-sm font-bold text-white shadow-md shadow-purple-100 transition hover:-translate-y-0.5"
                    >
                      ＋ Tambah Bab
                    </button>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-[#8060c8]">
                      📖 {chapters.length} Bab
                    </span>
                    <span className="rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-[#d477a1]">
                      📎 {selectedMaterial.attachments.length} Lampiran Materi
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-7">
                  {/* FORM BAB */}
                  {showChapterForm && (
                    <form
                      onSubmit={saveChapter}
                      className="mb-6 overflow-hidden rounded-2xl border border-[#e8ddf8] bg-[#fcfaff]"
                    >
                      <div className="border-b border-[#eee7f8] bg-[#f5efff] px-5 py-4">
                        <h3 className="font-extrabold text-[#514568]">
                          {editingChapterId !== null ? "✏️ Edit Bab" : "📖 Tambah Bab Baru"}
                        </h3>
                      </div>

                      <div className="space-y-4 p-5">
                        <div>
                          <label className={labelClass}>Judul Bab *</label>
                          <input
                            value={chapterTitle}
                            onChange={(e) => setChapterTitle(e.target.value)}
                            required
                            placeholder="Contoh: Konsep Dasar Listrik"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Deskripsi Bab</label>
                          <textarea
                            value={chapterDescription}
                            onChange={(e) => setChapterDescription(e.target.value)}
                            rows={2}
                            placeholder="Deskripsi bab (opsional)"
                            className={inputClass}
                          />
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <button
                            type="submit"
                            disabled={saving}
                            className={saveButtonClass}
                          >
                            {saving
                              ? "Menyimpan..."
                              : editingChapterId !== null
                                ? "💾 Simpan Perubahan Bab"
                                : "💾 Simpan Bab"}
                          </button>
                          <button
                            type="button"
                            onClick={resetChapterForm}
                            className={cancelButtonClass}
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  {/* DAFTAR BAB */}
                  {chapters.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-[#e5d9f5] bg-[#fcfaff] px-6 py-12 text-center">
                      <span className="text-4xl">📖</span>
                      <p className="mt-3 font-extrabold text-[#514568]">
                        Belum ada bab
                      </p>
                      <p className="mt-2 text-sm text-[#a397b5]">
                        Mulai susun materi dengan menambahkan bab pertama.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {chapters.map((chapter, chapterIndex) => (
                        <article
                          key={chapter.id}
                          className="overflow-hidden rounded-[24px] border border-[#e9e1f5] bg-white shadow-sm"
                        >
                          {/* HEADER BAB */}
                          <div className="bg-gradient-to-r from-[#f1eaff] to-[#fdf5fb] p-5">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div className="min-w-0">
                                <span className="inline-flex rounded-lg bg-white px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#8060c8] shadow-sm">
                                  BAB {chapterIndex + 1}
                                </span>
                                <h3 className="mt-2 break-words text-lg font-black text-[#30264b]">
                                  {chapter.title}
                                </h3>
                                {chapter.description && (
                                  <p className="mt-1 text-sm leading-5 text-[#897d99]">
                                    {chapter.description}
                                  </p>
                                )}
                              </div>

                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => moveChapter(chapter, -1)}
                                  disabled={chapterIndex === 0}
                                  title="Pindah ke atas"
                                  className="rounded-xl bg-white px-3 py-2 text-sm font-bold text-[#7955c8] shadow-sm transition hover:bg-[#f8f3ff] disabled:opacity-30"
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveChapter(chapter, 1)}
                                  disabled={chapterIndex === chapters.length - 1}
                                  title="Pindah ke bawah"
                                  className="rounded-xl bg-white px-3 py-2 text-sm font-bold text-[#7955c8] shadow-sm transition hover:bg-[#f8f3ff] disabled:opacity-30"
                                >
                                  ↓
                                </button>
                                <button
                                  type="button"
                                  onClick={() => startEditChapter(chapter)}
                                  className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#7955c8] shadow-sm hover:bg-[#f8f3ff]"
                                >
                                  ✏️ Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteChapter(chapter)}
                                  className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#dc6475] shadow-sm hover:bg-[#fff0f2]"
                                >
                                  🗑 Hapus
                                </button>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                resetSubchapterForm();
                                setActiveChapterId(chapter.id);
                                setShowSubchapterForm(true);
                                setMessage("");
                              }}
                              className="mt-4 rounded-xl bg-gradient-to-r from-[#7955c8] to-[#a47cdb] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:shadow-md"
                            >
                              ＋ Tambah Subbab
                            </button>
                          </div>

                          {/* FORM SUBBAB */}
                          {showSubchapterForm && activeChapterId === chapter.id && (
                            <form
                              onSubmit={saveSubchapter}
                              className="border-b border-[#eee7f8] bg-[#fcfaff] p-5"
                            >
                              <h4 className="mb-4 font-extrabold text-[#514568]">
                                {editingSubchapterId !== null
                                  ? "✏️ Edit Subbab"
                                  : "📝 Tambah Subbab"}
                              </h4>

                              <div className="space-y-4">
                                <div>
                                  <label className={labelClass}>Judul Subbab *</label>
                                  <input
                                    value={subchapterTitle}
                                    onChange={(e) => setSubchapterTitle(e.target.value)}
                                    required
                                    placeholder="Contoh: Pengertian Arus Listrik"
                                    className={inputClass}
                                  />
                                </div>

                                <div>
                                  <label className={labelClass}>Deskripsi Singkat</label>
                                  <input
                                    value={subchapterDescription}
                                    onChange={(e) => setSubchapterDescription(e.target.value)}
                                    placeholder="Deskripsi singkat (opsional)"
                                    className={inputClass}
                                  />
                                </div>

                                <div>
                                  <label className={labelClass}>Isi Pembelajaran</label>
                                  <textarea
                                    value={subchapterContent}
                                    onChange={(e) => setSubchapterContent(e.target.value)}
                                    rows={7}
                                    placeholder="Tuliskan materi subbab di sini..."
                                    className={inputClass + " leading-6"}
                                  />
                                </div>

                                <div className="flex flex-wrap gap-3">
                                  <button
                                    type="submit"
                                    disabled={saving}
                                    className={saveButtonClass}
                                  >
                                    {saving
                                      ? "Menyimpan..."
                                      : editingSubchapterId !== null
                                        ? "💾 Simpan Perubahan Subbab"
                                        : "💾 Simpan Subbab"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={resetSubchapterForm}
                                    className={cancelButtonClass}
                                  >
                                    Batal
                                  </button>
                                </div>
                              </div>
                            </form>
                          )}

                          {/* ISI SUBBAB */}
                          <div className="space-y-4 p-4 sm:p-5">
                            {chapter.subchapters.length === 0 ? (
                              <div className="rounded-xl bg-[#fcfaff] px-4 py-6 text-center">
                                <p className="text-sm text-[#a397b5]">
                                  Belum ada subbab di bab ini.
                                </p>
                              </div>
                            ) : (
                              chapter.subchapters.map((subchapter, subIndex) => (
                                <div
                                  key={subchapter.id}
                                  className="overflow-hidden rounded-2xl border border-[#eee7f8] bg-white"
                                >
                                  <div className="p-4 sm:p-5">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                      <div className="min-w-0">
                                        <span className="rounded-lg bg-[#fceefa] px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-[#c16f9b]">
                                          SUBBAB {chapterIndex + 1}.{subIndex + 1}
                                        </span>
                                        <h4 className="mt-2 break-words font-extrabold text-[#30264b]">
                                          {subchapter.title}
                                        </h4>
                                        {subchapter.description && (
                                          <p className="mt-1 text-xs leading-5 text-[#968ba6]">
                                            {subchapter.description}
                                          </p>
                                        )}
                                      </div>

                                      <div className="flex flex-wrap items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            moveSubchapter(chapter, subchapter, -1)
                                          }
                                          disabled={subIndex === 0}
                                          title="Pindah ke atas"
                                          className="rounded-lg bg-[#f5f0ff] px-2.5 py-2 text-xs font-bold text-[#7955c8] disabled:opacity-30"
                                        >
                                          ↑
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            moveSubchapter(chapter, subchapter, 1)
                                          }
                                          disabled={
                                            subIndex === chapter.subchapters.length - 1
                                          }
                                          title="Pindah ke bawah"
                                          className="rounded-lg bg-[#f5f0ff] px-2.5 py-2 text-xs font-bold text-[#7955c8] disabled:opacity-30"
                                        >
                                          ↓
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            startEditSubchapter(chapter.id, subchapter)
                                          }
                                          className="text-xs font-bold text-[#7955c8] hover:underline"
                                        >
                                          Edit
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => deleteSubchapter(subchapter)}
                                          className="text-xs font-bold text-[#dc6475] hover:underline"
                                        >
                                          Hapus
                                        </button>
                                      </div>
                                    </div>

                                    {subchapter.content && (
                                      <div className="mt-4 rounded-xl border border-[#eee7f8] bg-[#fcfaff] p-4">
                                        <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#8060c8]">
                                          <span>📄</span>
                                          Isi Pembelajaran
                                        </div>
                                        <p className="whitespace-pre-wrap text-sm leading-7 text-[#70647f]">
                                          {subchapter.content}
                                        </p>
                                      </div>
                                    )}

                                    {/* SUMBER BELAJAR */}
                                    <div className="mt-5 border-t border-[#f0eaf8] pt-4">
                                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                          <h5 className="font-extrabold text-[#514568]">
                                            Sumber Belajar
                                          </h5>
                                          <p className="mt-1 text-xs text-[#a397b5]">
                                            {subchapter.resources.length} sumber tersedia
                                          </p>
                                        </div>

                                        <button
                                          type="button"
                                          onClick={() => startAddResource(subchapter.id)}
                                          className="rounded-xl bg-[#f1eaff] px-3 py-2.5 text-xs font-extrabold text-[#7955c8] transition hover:bg-[#e8ddff]"
                                        >
                                          ＋ Tambah Sumber
                                        </button>
                                      </div>

                                      {/* FORM SUMBER BELAJAR */}
                                      {showResourceForm &&
                                        activeSubchapterId === subchapter.id && (
                                          <form
                                            onSubmit={saveResource}
                                            className="mb-4 overflow-hidden rounded-2xl border border-[#e8ddf8] bg-[#fcfaff]"
                                          >
                                            <div className="border-b border-[#eee7f8] bg-[#f5efff] px-5 py-4">
                                              <h5 className="font-extrabold text-[#514568]">
                                                {editingResourceId !== null
                                                  ? "✏️ Edit Sumber Belajar"
                                                  : "📎 Tambah Sumber Belajar"}
                                              </h5>
                                            </div>

                                            <div className="space-y-4 p-5">
                                              <div>
                                                <label className={labelClass}>Jenis Sumber</label>
                                                <select
                                                  value={resourceType}
                                                  onChange={(e) =>
                                                    setResourceType(e.target.value)
                                                  }
                                                  className={inputClass}
                                                >
                                                  {RESOURCE_TYPES.map((item) => (
                                                    <option
                                                      key={item.value}
                                                      value={item.value}
                                                    >
                                                      {item.label}
                                                    </option>
                                                  ))}
                                                </select>
                                              </div>

                                              <div>
                                                <label className={labelClass}>Judul *</label>
                                                <input
                                                  value={resourceTitle}
                                                  onChange={(e) =>
                                                    setResourceTitle(e.target.value)
                                                  }
                                                  required
                                                  placeholder="Contoh: LKPD Hukum Ohm"
                                                  className={inputClass}
                                                />
                                              </div>

                                              <div>
                                                <label className={labelClass}>Deskripsi</label>
                                                <input
                                                  value={resourceDescription}
                                                  onChange={(e) =>
                                                    setResourceDescription(e.target.value)
                                                  }
                                                  placeholder="Deskripsi sumber belajar (opsional)"
                                                  className={inputClass}
                                                />
                                              </div>

                                              <div>
                                                <label className={labelClass}>
                                                  Isi atau Tautan
                                                </label>
                                                <textarea
                                                  value={resourceContent}
                                                  onChange={(e) =>
                                                    setResourceContent(e.target.value)
                                                  }
                                                  rows={3}
                                                  placeholder="Tulis isi sumber belajar atau tempel tautan video/dokumen..."
                                                  className={inputClass}
                                                />
                                              </div>

                                              <div>
                                                <label className={labelClass}>
                                                  Upload File (opsional)
                                                </label>
                                                <input
                                                  ref={resourceFileRef}
                                                  type="file"
                                                  accept={ACCEPTED_FILES}
                                                  onChange={(e) =>
                                                    setResourceFile(
                                                      e.target.files?.[0] || null
                                                    )
                                                  }
                                                  className="block w-full rounded-xl border border-[#e9e1f5] bg-white p-3 text-xs text-[#70647f] file:mr-3 file:rounded-lg file:border-0 file:bg-[#f1eaff] file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#7955c8]"
                                                />

                                                {resourceFile && (
                                                  <p className="mt-2 text-xs text-[#968ba6]">
                                                    📎 {resourceFile.name} ·{" "}
                                                    {formatFileSize(resourceFile.size)}
                                                  </p>
                                                )}
                                              </div>

                                              <div className="flex flex-wrap gap-3">
                                                <button
                                                  type="submit"
                                                  disabled={saving}
                                                  className={saveButtonClass}
                                                >
                                                  {saving
                                                    ? "Menyimpan..."
                                                    : "💾 Simpan Sumber"}
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={resetResourceForm}
                                                  className={cancelButtonClass}
                                                >
                                                  Batal
                                                </button>
                                              </div>
                                            </div>
                                          </form>
                                        )}

                                      {subchapter.resources.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-[#e9e1f5] bg-[#fcfaff] p-5 text-center">
                                          <span className="text-2xl">📎</span>
                                          <p className="mt-2 text-xs text-[#a397b5]">
                                            Belum ada sumber belajar pada subbab ini.
                                          </p>
                                        </div>
                                      ) : (
                                        <div className="space-y-2">
                                          {subchapter.resources.map((resource) => (
                                            <div
                                              key={resource.id}
                                              className="flex flex-wrap items-center gap-3 rounded-xl border border-[#eee7f8] bg-[#fcfaff] p-3 transition hover:border-[#d8c7f1]"
                                            >
                                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
                                                {resource.resource_type === "lkpd"
                                                  ? "📋"
                                                  : resource.resource_type === "video"
                                                    ? "🎬"
                                                    : resource.resource_type === "reading"
                                                      ? "📚"
                                                      : resource.resource_type === "image"
                                                        ? "🖼️"
                                                        : "📎"}
                                              </div>

                                              <div className="min-w-0 flex-1">
                                                <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#9b83d5]">
                                                  {resourceLabel(resource.resource_type)}
                                                </p>
                                                <p className="mt-1 truncate text-sm font-bold text-[#514568]">
                                                  {resource.title}
                                                </p>
                                                {resource.file_name && (
                                                  <p className="mt-1 truncate text-xs text-[#a397b5]">
                                                    {resource.file_name}
                                                  </p>
                                                )}
                                              </div>

                                              {(resource.file_url ||
                                                (resource.resource_type === "link" &&
                                                  resource.content?.startsWith("http"))) && (
                                                <a
                                                  href={
                                                    resource.file_url ||
                                                    resource.content ||
                                                    "#"
                                                  }
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#7955c8] shadow-sm transition hover:bg-[#f1eaff]"
                                                >
                                                  Buka
                                                </a>
                                              )}

                                              <button
                                                type="button"
                                                onClick={() =>
                                                  startEditResource(resource)
                                                }
                                                className="rounded-lg px-2 py-2 text-xs font-bold text-[#7955c8] hover:bg-[#f1eaff]"
                                              >
                                                Edit
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  deleteResource(resource)
                                                }
                                                className="rounded-lg px-2 py-2 text-xs font-bold text-[#dc6475] hover:bg-[#fff0f2]"
                                              >
                                                Hapus
                                              </button>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
