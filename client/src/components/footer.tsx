import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold">Product</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link href="/dashboard">
                    <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                      Create Stickers
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/">
                    <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                      Features
                    </span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold">Resources</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a href="https://help.openai.com/en/articles/4936856-what-are-dall-e-s-content-and-safety-policies" 
                     className="text-muted-foreground hover:text-foreground transition-colors"
                     target="_blank"
                     rel="noopener noreferrer">
                    Content Policy
                  </a>
                </li>
                <li>
                  <a href="https://openai.com/blog/dall-e-3-is-now-available-in-chatgpt-plus-and-enterprise"
                     className="text-muted-foreground hover:text-foreground transition-colors"
                     target="_blank"
                     rel="noopener noreferrer">
                    About DALL-E 3
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold">Legal</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                    Privacy Policy
                  </span>
                </li>
                <li>
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                    Terms of Service
                  </span>
                </li>
              </ul>
            </div>
          </div>
          <div className="space-y-6">
            <div>
              <Link href="/">
                <span className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent cursor-pointer">
                  Dream Bees Art
                </span>
              </Link>
              <p className="mt-4 text-sm text-muted-foreground">
                Create unique, AI-powered stickers for your messages, social media, and more.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t pt-8">
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} AIStickr. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
