import { useCatalogProgram } from "@/hooks/use-catalog";
import { useParams, Link } from "wouter";
import { Loader2, ArrowLeft, PlayCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ProgramView() {
  const { id } = useParams<{ id: string }>();
  const { data: program, isLoading } = useCatalogProgram(id!);

  if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  if (!program) return <div className="h-screen flex items-center justify-center">Program not found</div>;

  const bannerUrl = program.assets?.find((a: any) => a.variant === 'landscape')?.url;

  return (
    <div className="min-h-screen bg-white font-body">
       <div className="relative bg-slate-900 text-white py-24">
          {bannerUrl && (
            <div className="absolute inset-0 z-0 opacity-40">
               <img src={bannerUrl} className="w-full h-full object-cover" />
               <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
            </div>
          )}
          
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
             <Link href="/catalog" className="inline-flex items-center text-slate-300 hover:text-white mb-8 transition-colors">
               <ArrowLeft className="w-4 h-4 mr-2" /> Back to Catalog
             </Link>
             <h1 className="text-4xl md:text-6xl font-display font-bold mb-6">{program.title}</h1>
             <p className="text-xl text-slate-200 max-w-3xl leading-relaxed">{program.description}</p>
          </div>
       </div>

       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid lg:grid-cols-3 gap-12">
             <div className="lg:col-span-2 space-y-12">
                <div>
                   <h2 className="text-2xl font-bold font-display text-slate-900 mb-6">Course Content</h2>
                   <div className="space-y-6">
                      {program.terms?.sort((a: any, b: any) => a.termNumber - b.termNumber).map((term: any) => (
                        <div key={term.id} className="border border-slate-200 rounded-xl overflow-hidden">
                           <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                             <h3 className="font-bold text-slate-800">Term {term.termNumber}: {term.title}</h3>
                           </div>
                           <div className="divide-y divide-slate-100">
                             {term.lessons?.sort((a: any, b: any) => a.lessonNumber - b.lessonNumber).map((lesson: any) => (
                               <div key={lesson.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer group">
                                  <div className="flex items-center gap-4">
                                     <div className={`h-10 w-10 rounded-full flex items-center justify-center ${lesson.isPaid ? 'bg-amber-100 text-amber-600' : 'bg-primary/10 text-primary'}`}>
                                       {lesson.isPaid ? <Lock className="w-5 h-5" /> : <PlayCircle className="w-5 h-5" />}
                                     </div>
                                     <div>
                                        <p className="font-medium text-slate-900 group-hover:text-primary transition-colors">{lesson.lessonNumber}. {lesson.title}</p>
                                        <p className="text-xs text-slate-500">{lesson.contentType} • {lesson.durationMs ? `${Math.round(lesson.durationMs/60000)}m` : 'N/A'}</p>
                                     </div>
                                  </div>
                                  {!lesson.isPaid && (
                                     <Button size="sm" variant="outline" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                       Start
                                     </Button>
                                  )}
                               </div>
                             ))}
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
             
             <div className="space-y-8">
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 sticky top-8">
                   <h3 className="font-bold font-display text-lg mb-4">Course Details</h3>
                   <div className="space-y-4 text-sm text-slate-600">
                      <div className="flex justify-between border-b border-slate-200 pb-2">
                        <span>Language</span>
                        <span className="font-medium text-slate-900 uppercase">{program.languagePrimary}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200 pb-2">
                        <span>Total Terms</span>
                        <span className="font-medium text-slate-900">{program.terms?.length || 0}</span>
                      </div>
                       <div className="flex justify-between border-b border-slate-200 pb-2">
                        <span>Updated</span>
                        <span className="font-medium text-slate-900">{new Date(program.updatedAt).toLocaleDateString()}</span>
                      </div>
                   </div>
                   <Button className="w-full mt-6 size-lg font-bold shadow-lg shadow-primary/20">
                     Enroll Now
                   </Button>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
}
