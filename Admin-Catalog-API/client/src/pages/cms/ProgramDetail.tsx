import { useProgram, useUpdateProgram, useCreateTerm, useCreateLesson, useUpsertProgramAsset } from "@/hooks/use-cms";
import { useParams } from "wouter";
import { Loader2, ArrowLeft, Plus, Video, FileText, Image as ImageIcon, Save } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { statusColors } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProgramSchema, insertTermSchema, insertLessonSchema } from "@shared/schema";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function ProgramDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: program, isLoading } = useProgram(id!);
  const [activeTab, setActiveTab] = useState<"content" | "assets" | "settings">("content");

  if (isLoading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  if (!program) return <div>Program not found</div>;

  return (
    <div className="space-y-8 animate-enter pb-20">
      {/* Header */}
      <div className="flex flex-col gap-6">
        <Link href="/cms/programs" className="text-sm text-slate-500 hover:text-slate-900 flex items-center">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Programs
        </Link>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-display font-bold text-slate-900">{program.title}</h1>
              <Badge className={statusColors[program.status as keyof typeof statusColors]}>
                {program.status}
              </Badge>
            </div>
            <p className="text-slate-500 max-w-2xl">{program.description}</p>
          </div>
          <div className="flex gap-2">
             <Link href={`/catalog/programs/${program.id}`} target="_blank">
               <Button variant="outline">View in Catalog</Button>
             </Link>
             <Button>Publish Changes</Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200">
          <div className="flex space-x-8">
            {["content", "assets", "settings"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`py-4 text-sm font-medium border-b-2 transition-colors capitalize ${
                  activeTab === tab 
                    ? "border-primary text-primary" 
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content Tab */}
      {activeTab === "content" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold font-display">Terms & Lessons</h2>
             <AddTermDialog programId={program.id} nextTermNumber={(program.terms?.length || 0) + 1} />
          </div>

          <div className="grid gap-6">
            {program.terms?.sort((a: any, b: any) => a.termNumber - b.termNumber).map((term: any) => (
              <Card key={term.id} className="overflow-hidden">
                <div className="bg-slate-50 p-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-slate-800">Term {term.termNumber}: {term.title}</h3>
                  <AddLessonDialog programId={program.id} termId={term.id} nextLessonNumber={(term.lessons?.length || 0) + 1} />
                </div>
                <div className="divide-y divide-slate-100">
                  {term.lessons?.length === 0 && (
                    <div className="p-8 text-center text-slate-400 text-sm">No lessons yet. Add one!</div>
                  )}
                  {term.lessons?.sort((a: any, b: any) => a.lessonNumber - b.lessonNumber).map((lesson: any) => (
                    <div key={lesson.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="h-8 w-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500">
                          {lesson.contentType === 'video' ? <Video className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 flex items-center gap-2">
                             {lesson.lessonNumber}. {lesson.title}
                             <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-normal text-slate-500 border-slate-200">
                               {lesson.status}
                             </Badge>
                          </p>
                          <p className="text-xs text-slate-400">
                            {lesson.durationMs ? `${Math.round(lesson.durationMs / 60000)} mins` : 'No duration'} • {lesson.isPaid ? 'Paid' : 'Free'}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100">Edit</Button>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Assets Tab */}
      {activeTab === "assets" && (
         <div className="grid md:grid-cols-2 gap-8">
            <AssetUploader 
              title="Portrait Poster" 
              variant="portrait" 
              programId={program.id}
              existingUrl={program.assets?.find((a: any) => a.variant === "portrait")?.url} 
            />
            <AssetUploader 
              title="Landscape Banner" 
              variant="landscape" 
              programId={program.id}
              existingUrl={program.assets?.find((a: any) => a.variant === "landscape")?.url} 
            />
         </div>
      )}

      {/* Settings Tab */}
      {activeTab === "settings" && (
         <ProgramSettingsForm program={program} />
      )}
    </div>
  );
}

// --- Helper Components ---

function AssetUploader({ title, variant, programId, existingUrl }: { title: string, variant: string, programId: string, existingUrl?: string }) {
  const { mutate, isPending } = useUpsertProgramAsset();
  const [url, setUrl] = useState(existingUrl || "");

  const handleSave = () => {
    mutate({
      programId,
      language: "en", // default for now
      variant,
      assetType: "poster",
      url
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="aspect-video bg-slate-100 rounded-lg border-2 border-dashed border-slate-200 flex flex-col items-center justify-center relative overflow-hidden group">
          {existingUrl ? (
            <img src={existingUrl} alt={title} className="w-full h-full object-cover" />
          ) : (
             <div className="text-center p-4">
               <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
               <p className="text-xs text-slate-400">No image set</p>
             </div>
          )}
        </div>
        <div className="flex gap-2">
          <Input 
            placeholder="Image URL..." 
            value={url} 
            onChange={e => setUrl(e.target.value)} 
          />
          <Button onClick={handleSave} disabled={isPending}>
            <Save className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AddTermDialog({ programId, nextTermNumber }: { programId: string, nextTermNumber: number }) {
  const { mutate, isPending } = useCreateTerm();
  const [open, setOpen] = useState(false);
  const form = useForm({
    defaultValues: { title: `Term ${nextTermNumber}` }
  });

  const onSubmit = (data: { title: string }) => {
    mutate({ programId, termNumber: nextTermNumber, title: data.title }, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm"><Plus className="w-4 h-4 mr-2" /> Add Term</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add New Term</DialogTitle></DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Term Title</label>
            <Input {...form.register("title")} />
          </div>
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? "Adding..." : "Add Term"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddLessonDialog({ programId, termId, nextLessonNumber }: { programId: string, termId: string, nextLessonNumber: number }) {
  const { mutate, isPending } = useCreateLesson();
  const [open, setOpen] = useState(false);
  
  const form = useForm({
    resolver: zodResolver(insertLessonSchema.pick({ title: true, contentType: true, durationMs: true, isPaid: true })),
    defaultValues: {
      title: "",
      contentType: "video",
      durationMs: 0,
      isPaid: false
    }
  });

  const onSubmit = (data: any) => {
    mutate({
      programId, // needed for cache invalidation key
      termId,
      lessonNumber: nextLessonNumber,
      contentLanguagePrimary: "en",
      contentLanguagesAvailable: ["en"],
      ...data
    }, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10">
          <Plus className="w-4 h-4 mr-1" /> Add Lesson
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add Lesson {nextLessonNumber}</DialogTitle></DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <Input {...form.register("title")} />
            {form.formState.errors.title && <p className="text-xs text-red-500">{form.formState.errors.title.message}</p>}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <select {...form.register("contentType")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="video">Video</option>
                <option value="article">Article</option>
              </select>
            </div>
             <div className="space-y-2">
              <label className="text-sm font-medium">Duration (ms)</label>
              <Input type="number" {...form.register("durationMs", { valueAsNumber: true })} />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <input type="checkbox" {...form.register("isPaid")} id="isPaid" className="rounded border-slate-300" />
            <label htmlFor="isPaid" className="text-sm font-medium">Premium Content (Paid)</label>
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? "Adding..." : "Add Lesson"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ProgramSettingsForm({ program }: { program: any }) {
  const { mutate, isPending } = useUpdateProgram();
  const form = useForm({
    resolver: zodResolver(insertProgramSchema.pick({ title: true, description: true })),
    defaultValues: {
      title: program.title,
      description: program.description
    }
  });

  const onSubmit = (data: any) => {
    mutate({ id: program.id, ...data });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">General Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
          <div className="space-y-2">
            <label className="text-sm font-medium">Program Title</label>
            <Input {...form.register("title")} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Input {...form.register("description")} />
          </div>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
