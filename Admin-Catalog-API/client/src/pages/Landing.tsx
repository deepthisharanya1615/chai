import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, BookOpen, Layers, Zap, Globe } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-slate-100 sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold font-display">
              E
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-slate-900">EduCMS</span>
          </div>
          <div className="flex items-center space-x-4">
             <Link href="/catalog">
              <Button variant="ghost">Catalog</Button>
             </Link>
            {user ? (
              <Link href="/cms">
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              <a href="/api/login">
                <Button>Login with Replit</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="relative pt-16 pb-24 lg:pt-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 text-center lg:text-left">
              <h1 className="text-4xl lg:text-6xl font-display font-bold tracking-tight text-slate-900 mb-6">
                Manage your education empire with <span className="text-primary">elegance</span>.
              </h1>
              <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto lg:mx-0">
                A powerful, modern Content Management System designed for educational programs. 
                Schedule lessons, manage multi-language assets, and publish to the world.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                {user ? (
                  <Link href="/cms">
                     <Button size="lg" className="w-full sm:w-auto text-lg px-8">
                      Enter Dashboard <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </Link>
                ) : (
                  <a href="/api/login">
                    <Button size="lg" className="w-full sm:w-auto text-lg px-8">
                      Get Started <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </a>
                )}
                <Link href="/catalog">
                   <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg px-8">
                    View Public Catalog
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="lg:col-span-6 mt-16 lg:mt-0 relative">
               {/* Hero Visual Abstract */}
               <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-white p-2">
                 {/* Unsplash image: abstract modern architecture or clean desk */}
                 {/*  */}
                 <img 
                   src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&h=600&fit=crop&q=80" 
                   alt="Platform Dashboard Preview" 
                   className="rounded-xl w-full h-auto object-cover"
                 />
                 
                 {/* Floating Card */}
                 <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl border border-slate-100 max-w-xs animate-enter hidden md:block">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                        <Zap className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">Live Status</p>
                        <p className="text-xs text-slate-500">System Operational</p>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full w-3/4 bg-green-500 rounded-full"></div>
                    </div>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="bg-slate-50 py-24 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                icon: Layers,
                title: "Structured Curriculum",
                desc: "Organize content into Programs, Terms, and Lessons with ease."
              },
              {
                icon: Globe,
                title: "Multi-language",
                desc: "Native support for multiple languages for both content and assets."
              },
              {
                icon: BookOpen,
                title: "Public Catalog",
                desc: "Auto-generated public API and catalog views for your students."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-900">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
