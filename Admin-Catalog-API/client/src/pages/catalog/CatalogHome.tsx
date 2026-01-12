import { useCatalogPrograms } from "@/hooks/use-catalog";
import { Link } from "wouter";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export default function CatalogHome() {
  const [search, setSearch] = useState("");
  const { data: programs, isLoading } = useCatalogPrograms();

  const filtered = programs?.filter((p: any) => 
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 font-body">
      {/* Public Header */}
      <header className="bg-white border-b border-slate-200 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <Link href="/" className="font-display font-bold text-2xl text-slate-900 tracking-tight">
            EduCMS <span className="text-primary">Catalog</span>
          </Link>
          <div className="flex gap-2">
             <Link href="/">
               <Button variant="ghost">Home</Button>
             </Link>
             <a href="/api/login">
               <Button>Login</Button>
             </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16 space-y-4">
           <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900">Explore our Courses</h1>
           <p className="text-lg text-slate-600 max-w-2xl mx-auto">
             Discover world-class educational content curated just for you.
           </p>
           <div className="max-w-lg mx-auto relative mt-8">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
             <Input 
                className="pl-10 h-12 rounded-full shadow-sm border-slate-200 text-lg"
                placeholder="Search for anything..."
                value={search}
                onChange={e => setSearch(e.target.value)}
             />
           </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered?.map((program: any) => (
              <Link key={program.id} href={`/catalog/programs/${program.id}`}>
                 <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-slate-200 overflow-hidden cursor-pointer group h-full flex flex-col">
                    <div className="aspect-video bg-slate-100 relative overflow-hidden">
                       {program.assets?.find((a: any) => a.variant === 'landscape')?.url ? (
                         <img 
                           src={program.assets.find((a: any) => a.variant === 'landscape').url} 
                           alt={program.title}
                           className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                         />
                       ) : (
                         <div className="w-full h-full flex items-center justify-center bg-slate-200 text-slate-400">
                           <span className="font-display font-bold text-4xl opacity-20">{program.title[0]}</span>
                         </div>
                       )}
                       <div className="absolute top-3 right-3">
                         <Badge variant="secondary" className="backdrop-blur-md bg-white/80">
                           {program.terms?.length || 0} Terms
                         </Badge>
                       </div>
                    </div>
                    <CardContent className="p-6 flex-1 flex flex-col">
                       <h3 className="text-xl font-bold font-display text-slate-900 mb-2 group-hover:text-primary transition-colors">
                         {program.title}
                       </h3>
                       <p className="text-slate-500 line-clamp-2 text-sm mb-4 flex-1">
                         {program.description}
                       </p>
                       <div className="flex items-center gap-2 mt-auto">
                         {program.topics?.map((t: any) => (
                            <Badge key={t.topicId} variant="outline" className="text-xs font-normal">
                               Topic {t.topicId}
                            </Badge>
                         ))}
                       </div>
                    </CardContent>
                 </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
