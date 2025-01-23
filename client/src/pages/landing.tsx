import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Sparkles, Upload, Download, Star } from "lucide-react";

export default function Landing() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative isolate px-6 lg:px-8 pt-20 md:pt-28 overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-30">
          <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" />
        </div>
        
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="inline-flex items-center rounded-full px-4 py-1 text-sm font-medium bg-primary/10 text-primary ring-1 ring-inset ring-primary/20 mb-8 animate-fade-in">
              ✨ Powered by DALL-E 3
            </span>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent animate-slide-up">
              Turn Your Ideas Into<br />Beautiful Stickers
            </h1>
            <p className="mt-6 text-lg md:text-xl leading-8 text-muted-foreground max-w-2xl mx-auto animate-fade-in">
              Create stunning, unique stickers in seconds. Perfect for messaging, social media, or your personal collection. No design skills needed.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-y-4 animate-fade-in">
              <Link href="/dashboard">
                <Button size="lg" className="text-lg h-14 px-10 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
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
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="flex items-center justify-center space-x-8">
            <div className="flex items-center px-6 py-4 bg-primary/5 rounded-2xl">
              <Star className="h-5 w-5 text-yellow-400 mr-2" />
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
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-base font-semibold text-primary">Why Choose AIStickrMaker</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">The Future of Sticker Creation</p>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Experience lightning-fast sticker generation with cutting-edge AI technology. From concept to sticker in seconds.
            </p>
          </div>

          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              <div className="flex flex-col items-start hover:translate-y-[-4px] transition-transform duration-200">
                <div className="rounded-2xl bg-primary/10 p-3 ring-1 ring-primary/20">
                  <Sparkles className="h-7 w-7 text-primary" />
                </div>
                <dt className="mt-4 font-semibold text-lg">AI-Powered Magic</dt>
                <dd className="mt-2 leading-7 text-muted-foreground">
                  Harness DALL-E 3's advanced AI to generate unique, stunning stickers in seconds. Just describe what you want.
                </dd>
              </div>
              <div className="flex flex-col items-start hover:translate-y-[-4px] transition-transform duration-200">
                <div className="rounded-2xl bg-primary/10 p-3 ring-1 ring-primary/20">
                  <Upload className="h-7 w-7 text-primary" />
                </div>
                <dt className="mt-4 font-semibold text-lg">Photo to Sticker</dt>
                <dd className="mt-2 leading-7 text-muted-foreground">
                  Transform your photos into beautiful, stylized stickers with one click. Perfect for personal branding.
                </dd>
              </div>
              <div className="flex flex-col items-start hover:translate-y-[-4px] transition-transform duration-200">
                <div className="rounded-2xl bg-primary/10 p-3 ring-1 ring-primary/20">
                  <Download className="h-7 w-7 text-primary" />
                </div>
                <dt className="mt-4 font-semibold text-lg">Easy Download</dt>
                <dd className="mt-2 leading-7 text-muted-foreground">
                  Export your stickers in high-quality PNG format, ready to use anywhere. Free unlimited downloads.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative isolate mt-12 px-6 py-24 sm:py-32 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/5 to-background rounded-3xl" />
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Start Creating Beautiful Stickers Today
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Join over 10,000 creators who've already generated 1M+ unique stickers. Your perfect sticker is just seconds away.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-y-4">
            <Link href="/dashboard">
              <Button size="lg" className="text-lg h-14 px-10 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                <Sparkles className="mr-2 h-5 w-5" />
                Start Creating for Free
              </Button>
            </Link>
            <p className="text-sm text-muted-foreground">No design skills needed • Unlimited stickers</p>
          </div>
        </div>
      </section>
    </div>
  );
}
