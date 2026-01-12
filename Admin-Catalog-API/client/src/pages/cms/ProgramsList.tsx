import { usePrograms, useCreateProgram } from "@/hooks/use-cms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProgramSchema } from "@shared/schema";
import { z } from "zod";
import { statusColors, formatDate } from "@/lib/utils";

// Create form schema
const createSchema = insertProgramSchema.pick({
  title: true,
  description: true,
  languagePrimary: true,
});

type CreateFormValues = z.infer<typeof createSchema>;

export default function ProgramsList() {
  const { data: programs, isLoading } = usePrograms();
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredPrograms = programs?.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Programs</h1>
          <p className="text-slate-500 mt-1">Manage your educational program offerings</p>
        </div>
        <CreateProgramDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      </div>

      <div className="flex items-center space-x-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <Search className="w-5 h-5 text-slate-400" />
        <Input 
          placeholder="Search programs..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border-none shadow-none focus-visible:ring-0 px-0"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredPrograms?.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              <p className="text-slate-500">No programs found. Create your first one!</p>
            </div>
          ) : (
            filteredPrograms?.map((program) => (
              <Link key={program.id} href={`/cms/programs/${program.id}`}>
                <div className="group bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-primary/50 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary transition-colors">
                        {program.title}
                      </h3>
                      <Badge variant="secondary" className={statusColors[program.status as keyof typeof statusColors]}>
                        {program.status}
                      </Badge>
                    </div>
                    <p className="text-slate-500 text-sm line-clamp-1">{program.description || "No description provided"}</p>
                  </div>
                  <div className="flex items-center gap-6 text-sm text-slate-400">
                    <div className="flex flex-col sm:items-end">
                      <span className="text-xs uppercase tracking-wider font-semibold">Language</span>
                      <span className="text-slate-700">{program.languagePrimary}</span>
                    </div>
                     <div className="flex flex-col sm:items-end">
                      <span className="text-xs uppercase tracking-wider font-semibold">Updated</span>
                      <span className="text-slate-700">{formatDate(program.updatedAt)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function CreateProgramDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (v: boolean) => void }) {
  const { mutate, isPending } = useCreateProgram();
  const form = useForm<CreateFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      title: "",
      description: "",
      languagePrimary: "en",
    }
  });

  const onSubmit = (data: CreateFormValues) => {
    mutate({ ...data, languagesAvailable: [data.languagePrimary] }, {
      onSuccess: () => {
        onOpenChange(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="shadow-lg shadow-primary/25">
          <Plus className="w-4 h-4 mr-2" />
          Create Program
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Program</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <Input {...form.register("title")} placeholder="e.g. Introduction to React" />
            {form.formState.errors.title && <p className="text-xs text-red-500">{form.formState.errors.title.message}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Input {...form.register("description")} placeholder="Short summary..." />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Primary Language (code)</label>
            <Input {...form.register("languagePrimary")} placeholder="en" />
          </div>
          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Program"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
