import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Sparkles, Upload, Download } from "lucide-react";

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
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              Create Amazing Stickers with AI
            </h1>
            <p className="mt-6 text-lg md:text-xl leading-8 text-muted-foreground max-w-2xl mx-auto">
              Transform your ideas into beautiful stickers using DALL-E 3's advanced AI technology. Perfect for messaging, social media, or personal collections.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/dashboard">
                <Button size="lg" className="text-lg h-12 px-8">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Start Creating
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-base font-semibold text-primary">Create Faster</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Everything you need to create stickers</p>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Create custom stickers in seconds with our powerful AI-powered platform.
            </p>
          </div>

          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              <div className="flex flex-col items-start">
                <div className="rounded-lg bg-primary/10 p-2 ring-1 ring-primary/20">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <dt className="mt-4 font-semibold text-lg">Instant Generation</dt>
                <dd className="mt-2 leading-7 text-muted-foreground">
                  Generate unique stickers in seconds using DALL-E 3's advanced AI technology
                </dd>
              </div>
              <div className="flex flex-col items-start">
                <div className="rounded-lg bg-primary/10 p-2 ring-1 ring-primary/20">
                  <Upload className="h-6 w-6 text-primary" />
                </div>
                <dt className="mt-4 font-semibold text-lg">Photo to Sticker</dt>
                <dd className="mt-2 leading-7 text-muted-foreground">
                  Upload your photos and automatically convert them into stylized stickers
                </dd>
              </div>
              <div className="flex flex-col items-start">
                <div className="rounded-lg bg-primary/10 p-2 ring-1 ring-primary/20">
                  <Download className="h-6 w-6 text-primary" />
                </div>
                <dt className="mt-4 font-semibold text-lg">Easy Download</dt>
                <dd className="mt-2 leading-7 text-muted-foreground">
                  Download your stickers instantly in high quality PNG format
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative isolate mt-12 px-6 py-24 sm:py-32 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background to-background/80" />
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to create your stickers?
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Join thousands of creators making unique stickers with AI. Start creating your own stickers today.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link href="/dashboard">
              <Button size="lg" className="text-lg">
                Get Started Now
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
