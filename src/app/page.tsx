
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Leaf,
  Droplets,
  MessageCircle,
  BarChart,
  Bot,
  CloudSun,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ZaraiSenseLogo } from '@/components/icons';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/theme-toggle';

const featureCards = [
  {
    icon: <Leaf className="h-8 w-8 text-primary" />,
    title: 'AI Crop Diagnostics',
    description:
      'Instantly identify crop diseases and receive expert treatment advice by uploading a photo.',
  },
  {
    icon: <CloudSun className="h-8 w-8 text-primary" />,
    title: 'Smart Weather Alerts',
    description:
      'Get hyperlocal weather forecasts and AI-powered risk alerts for pests, frost, and floods.',
  },
  {
    icon: <Droplets className="h-8 w-8 text-primary" />,
    title: 'Precision Irrigation',
    description:
      'Optimize water usage with custom irrigation schedules based on real-time soil and weather data.',
  },
  {
    icon: <Bot className="h-8 w-8 text-primary" />,
    title: '24/7 AI Advisory',
    description:
      'Ask questions in your local language via text or voice and get instant, actionable farming advice.',
  },
  {
    icon: <BarChart className="h-8 w-8 text-primary" />,
    title: 'Yield Optimization',
    description:
      'Maximize your harvest potential with AI-driven recommendations on planting, fertilization, and more.',
  },
  {
    icon: <MessageCircle className="h-8 w-8 text-primary" />,
    title: 'Community Support',
    description:
      'Connect with other farmers and agricultural experts to share knowledge and best practices.',
  },
];

const howItWorksSteps = [
    {
        step: 1,
        title: "Create Your Profile",
        description: "Sign up in minutes with your phone number and tell us about your farm and crops.",
    },
    {
        step: 2,
        title: "Get AI Insights",
        description: "Use our tools to diagnose crop issues, get irrigation schedules, and receive weather alerts.",
    },
    {
        step: 3,
        title: "Boost Your Yield",
        description: "Apply the AI-powered recommendations to improve crop health and increase your harvest.",
    }
]

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-field');
  const testimonialAvatar = PlaceHolderImages.find((img) => img.id === 'farmer-avatar');

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-background/95 backdrop-blur-sm sticky top-0 z-50 border-b">
        <Link href="#" className="flex items-center justify-center gap-2" prefetch={false}>
          <ZaraiSenseLogo className="h-8 w-8" />
          <span className="text-xl font-semibold text-primary">ZaraiSense</span>
        </Link>
        <nav className="ml-auto flex gap-2 sm:gap-4 items-center">
          <ThemeToggle />
          <Button asChild variant="ghost">
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Get Started Free</Link>
          </Button>
        </nav>
      </header>
      <main className="flex-1">
        
        {/* Hero Section */}
        <section className="relative w-full h-[60vh] md:h-[70vh] flex items-center justify-center text-center text-white">
            {heroImage && (
                <Image
                    src={heroImage.imageUrl}
                    alt={heroImage.description}
                    data-ai-hint={heroImage.imageHint}
                    fill
                    className="object-cover"
                    priority
                />
            )}
            <div className="absolute inset-0 bg-black/50" />
            <div className="relative container px-4 md:px-6 z-10">
                <div className="max-w-3xl mx-auto space-y-4">
                    <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl text-shadow">
                        Empowering Farmers with AI Technology
                    </h1>
                    <p className="text-lg md:text-xl text-primary-foreground/90 text-shadow-sm">
                        Get instant diagnostics, smart alerts, and expert advice to cultivate a more resilient and profitable farm.
                    </p>
                    <div className="pt-4">
                        <Button asChild size="lg">
                            <Link href="/signup">Start Farming Smarter</Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-card">
          <div className="container space-y-12 px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm font-medium">
                  Key Features
                </div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                  A New Era of Digital Agriculture
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Our platform integrates cutting-edge AI to provide comprehensive support at every stage of the farming lifecycle.
                </p>
              </div>
            </div>
            <div className="mx-auto grid items-start gap-8 sm:max-w-4xl sm:grid-cols-2 md:gap-12 lg:max-w-5xl lg:grid-cols-3">
              {featureCards.map((feature, index) => (
                <div key={index} className="flex flex-col items-center text-center gap-2">
                    <div className="bg-primary/10 p-4 rounded-full">
                        {feature.icon}
                    </div>
                    <h3 className="text-xl font-bold">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* How It Works Section */}
        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="space-y-2">
                         <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm font-medium">
                            Easy as 1-2-3
                        </div>
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">How It Works</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                           Get started in a few simple steps and unlock the power of AI for your farm.
                        </p>
                    </div>
                </div>
                <div className="relative grid gap-12 md:grid-cols-3">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -translate-y-8 hidden md:block" />
                    {howItWorksSteps.map((step) => (
                        <div key={step.step} className="relative flex flex-col items-center text-center gap-4">
                           <div className="relative z-10 flex items-center justify-center w-16 h-16 rounded-full bg-primary text-2xl font-bold text-primary-foreground border-4 border-background">
                             {step.step}
                           </div>
                           <h3 className="text-2xl font-bold">{step.title}</h3>
                           <p className="text-muted-foreground">{step.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
        
        {/* Testimonial Section */}
        <section id="testimonial" className="w-full py-12 md:py-24 lg:py-32 bg-card">
            <div className="container px-4 md:px-6">
                 <div className="max-w-3xl mx-auto text-center space-y-6">
                    {testimonialAvatar && (
                        <Avatar className="w-24 h-24 mx-auto border-4 border-primary/20">
                            <AvatarImage src={testimonialAvatar.imageUrl} alt={testimonialAvatar.description} data-ai-hint={testimonialAvatar.imageHint} />
                            <AvatarFallback>FK</AvatarFallback>
                        </Avatar>
                    )}
                    <blockquote className="text-xl md:text-2xl font-medium">
                        "ZaraiSense changed everything. The AI diagnostics saved my wheat crop from rust, and the irrigation schedule saved me water and money. It's like having an expert in my pocket."
                    </blockquote>
                    <div>
                        <p className="font-semibold">Faisal Khan</p>
                        <p className="text-sm text-muted-foreground">Wheat Farmer, Punjab</p>
                    </div>
                 </div>
            </div>
        </section>

      </main>
      <footer className="bg-muted/40 border-t">
        <div className="container grid items-center gap-8 px-4 py-12 md:px-6 md:grid-cols-3">
            <div className="flex flex-col gap-2">
                 <Link href="#" className="flex items-center justify-start gap-2" prefetch={false}>
                    <ZaraiSenseLogo className="h-8 w-8" />
                    <span className="text-xl font-semibold text-primary">ZaraiSense</span>
                </Link>
                 <p className="text-sm text-muted-foreground max-w-sm">
                    Empowering Pakistan's farmers with data-driven insights for a sustainable and prosperous future.
                </p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm md:col-span-2 md:grid-cols-3">
                <div className="grid gap-1">
                    <h3 className="font-semibold">Platform</h3>
                    <Link href="#features" className="hover:underline">Features</Link>
                    <Link href="#how-it-works" className="hover:underline">How It Works</Link>
                    <Link href="/signup" className="hover:underline">Sign Up</Link>
                </div>
                 <div className="grid gap-1">
                    <h3 className="font-semibold">Company</h3>
                    <Link href="#" className="hover:underline">About Us</Link>
                    <Link href="#" className="hover:underline">Contact</Link>
                </div>
                 <div className="grid gap-1">
                    <h3 className="font-semibold">Legal</h3>
                    <Link href="#" className="hover:underline">Terms of Service</Link>
                    <Link href="#" className="hover:underline">Privacy Policy</Link>
                </div>
            </div>
        </div>
        <div className="bg-muted border-t">
            <div className="container flex flex-col gap-2 sm:flex-row py-4 items-center justify-between px-4 md:px-6">
                <p className="text-xs text-muted-foreground">
                &copy; {new Date().getFullYear()} ZaraiSense. All rights reserved.
                </p>
            </div>
        </div>
      </footer>
    </div>
  );
}

    