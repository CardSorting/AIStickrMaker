import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Sparkles, Upload, Download, Star, Hexagon, CircleDot } from "lucide-react";

export default function Landing() {
  return (
    <div className="relative">
      {/* Floating Bee Icons */}
      <div className="fixed pointer-events-none">
        <CircleDot className="bee-icon text-amber-400 h-3 w-3 absolute top-20 left-[10%]" />
        <CircleDot className="bee-icon text-amber-400 h-3 w-3 absolute top-40 right-[15%] animation-delay-500" />
        <CircleDot className="bee-icon text-amber-400 h-3 w-3 absolute top-80 left-[20%] animation-delay-1000" />
      </div>
      {/* Hero Section */}
      <section className="relative isolate px-6 lg:px-8 pt-20 md:pt-28 overflow-hidden honeycomb-bg">
        <div className="absolute inset-0 -z-10">
          <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-amber-300/40 to-yellow-600/40 opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTYiIGhlaWdodD0iMTAwIiB2aWV3Qm94PSIwIDAgNTYgMTAwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxwYXRoIGQ9Ik0yOCAwTDAgMjVWNzVMNTYgMjVWNzVMMjggMTAwTDAgNzVWMjVMMjggMEw1NiAyNVY3NUwyOCAxMDBaIiBmaWxsPSJub25lIiBzdHJva2U9IiNGQkQzOEQiIHN0cm9rZS13aWR0aD0iMC41Ii8+PC9zdmc+')] opacity-10" />
        </div>
        
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="inline-flex items-center rounded-full px-4 py-1 text-sm font-medium bg-amber-100 text-amber-700 ring-1 ring-inset ring-amber-300 mb-8 animate-fade-in hover:bg-amber-200 transition-colors honey-drip">
              ✨ Powered by DreamBees AI
            </span>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl bg-gradient-to-r from-amber-500 to-yellow-600 bg-clip-text text-transparent animate-slide-up relative honey-drip">
              Create Magical Stickers<br />with DreamBees AI
            </h1>
            <p className="mt-6 text-lg md:text-xl leading-8 text-muted-foreground max-w-2xl mx-auto animate-fade-in">
              Transform your ideas into enchanting stickers with our bee-powered AI technology. Join the hive of creators and let your imagination soar. No design skills needed.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-y-4 animate-fade-in">
              <Link href="/dashboard">
                <Button size="lg" className="hex-button text-lg h-14 px-10 text-white hover:text-white">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Create Your First Sticker
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">Join 10,000+ creators • No credit card required</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="py-16 relative">
        <div className="honey-divider absolute top-0 w-full"></div>
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="flex items-center justify-center space-x-8">
            <div className="flex items-center px-6 py-4 bg-amber-50 rounded-2xl border border-amber-200">
              <Hexagon className="h-5 w-5 text-amber-400 mr-2 rotate-30" />
              <span className="font-medium">4.9/5 rating</span>
            </div>
            <div className="h-8 w-px bg-border" />
            <p className="text-sm text-muted-foreground italic">
              "The best sticker maker I've ever used! Super intuitive and the results are amazing."
              <span className="block mt-2 font-medium text-foreground">— Sarah K., Designer</span>
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 sm:py-32 relative">
        <div className="honey-divider absolute top-0 w-full"></div>
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-base font-semibold text-amber-600">Why Choose DreamBees</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl bg-gradient-to-r from-amber-500 to-yellow-600 bg-clip-text text-transparent">The DreamBees Difference</p>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Join our buzzing community of creators and experience the magic of AI-powered sticker generation. From imagination to reality in seconds.
            </p>
          </div>

          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              <div className="feature-hexagon hover:translate-y-[-4px] transition-transform duration-200 group">
                <div className="rounded-2xl bg-gradient-to-r from-amber-100 to-yellow-200 p-3 ring-1 ring-amber-300 group-hover:ring-amber-400 transition-all">
                  <Sparkles className="h-7 w-7 text-amber-600" />
                </div>
                <dt className="mt-4 font-semibold text-lg">Bee-Powered AI Magic</dt>
                <dd className="mt-2 leading-7 text-muted-foreground">
                  Experience the magic of our bee-inspired AI technology. Create unique, enchanting stickers that capture your vision perfectly.
                </dd>
              </div>
              <div className="feature-hexagon hover:translate-y-[-4px] transition-transform duration-200 group">
                <div className="rounded-2xl bg-gradient-to-r from-amber-100 to-yellow-200 p-3 ring-1 ring-amber-300 group-hover:ring-amber-400 transition-all">
                  <Hexagon className="h-7 w-7 text-amber-600" />
                </div>
                <dt className="mt-4 font-semibold text-lg">Hive of Creativity</dt>
                <dd className="mt-2 leading-7 text-muted-foreground">
                  Join our vibrant community of creators. Share, discover, and get inspired by amazing sticker designs from around the world.
                </dd>
              </div>
              <div className="feature-hexagon hover:translate-y-[-4px] transition-transform duration-200 group">
                <div className="rounded-2xl bg-gradient-to-r from-amber-100 to-yellow-200 p-3 ring-1 ring-amber-300 group-hover:ring-amber-400 transition-all">
                  <Download className="h-7 w-7 text-amber-600" />
                </div>
                <dt className="mt-4 font-semibold text-lg">Sweet & Simple Export</dt>
                <dd className="mt-2 leading-7 text-muted-foreground">
                  Download your stickers instantly in high-quality PNG format. Ready to use anywhere, anytime. Free unlimited downloads.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative isolate mt-12 px-6 py-24 sm:py-32 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-amber-100/20 to-background rounded-3xl overflow-hidden honeycomb-bg">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTYiIGhlaWdodD0iMTAwIiB2aWV3Qm94PSIwIDAgNTYgMTAwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxwYXRoIGQ9Ik0yOCAwTDAgMjVWNzVMNTYgMjVWNzVMMjggMTAwTDAgNzVWMjVMMjggMEw1NiAyNVY3NUwyOCAxMDBaIiBmaWxsPSJub25lIiBzdHJva2U9IiNGQkQzOEQiIHN0cm9rZS13aWR0aD0iMC41Ii8+PC9zdmc+')] opacity-5" />
        </div>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Join the DreamBees Hive Today
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Join our growing hive of 10,000+ creative minds who've already created over 1M+ magical stickers. Your next masterpiece awaits!
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-y-4">
            <Link href="/dashboard">
              <Button size="lg" className="hex-button text-lg h-14 px-10 text-white hover:text-white">
                <Sparkles className="mr-2 h-5 w-5" />
                Start Creating Magic
              </Button>
            </Link>
            <p className="text-sm text-muted-foreground pollen-particles">No design skills needed • Unlimited stickers • Join the hive today</p>
          </div>
        </div>
      </section>
    </div>
  );
}
