import { useTopics, useCreateTopic } from "@/hooks/use-cms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tags, Plus, Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

export default function TopicManager() {
  const { data: topics, isLoading } = useTopics();
  const { mutate, isPending } = useCreateTopic();
  const { register, handleSubmit, reset } = useForm<{ name: string }>();

  const onSubmit = (data: { name: string }) => {
    mutate(data, {
      onSuccess: () => reset()
    });
  };

  return (
    <div className="space-y-8 animate-enter max-w-4xl">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Topics</h1>
        <p className="text-slate-500 mt-1">Categorize your programs for easier discovery.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
           <CardHeader>
             <CardTitle className="text-lg flex items-center gap-2">
               <Tags className="w-5 h-5 text-primary" /> Existing Topics
             </CardTitle>
           </CardHeader>
           <CardContent>
             {isLoading ? (
               <Loader2 className="animate-spin text-slate-400" />
             ) : (
               <div className="flex flex-wrap gap-2">
                 {topics?.map((topic) => (
                   <div key={topic.id} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm font-medium border border-slate-200">
                     {topic.name}
                   </div>
                 ))}
                 {topics?.length === 0 && <p className="text-slate-400 text-sm">No topics created yet.</p>}
               </div>
             )}
           </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" /> Create New Topic
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                 <label className="text-sm font-medium">Topic Name</label>
                 <Input {...register("name", { required: true })} placeholder="e.g. Mathematics, Science..." />
              </div>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Creating..." : "Create Topic"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
