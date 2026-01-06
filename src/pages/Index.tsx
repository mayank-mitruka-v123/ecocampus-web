import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Leaf,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Recycle,
  Users,
} from "lucide-react";
import ListingCard from "@/components/ListingCard";
import { mockListings } from "@/data/mockListings";
import heroBanner from "@/assets/hero-banner.jpg";
import { signInWithGoogle } from "@/lib/auth";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/hooks/useAuth";

const Index = () => {
  const featuredListings = mockListings.slice(0, 4);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleGetStarted = async () => {
    try {
      if (user) {
        toast({
          title: "You're already signed in 👋",
          description: `Welcome back ${user.displayName}`,
        });
        return;
      }

      const loggedInUser = await signInWithGoogle();
      toast({
        title: "Welcome to EcoCampus 🎉",
        description: `Signed in as ${loggedInUser.displayName}`,
      });
    } catch (error: any) {
      toast({
        title: "Sign in failed ❌",
        description: error.message || "Only university emails are allowed",
        variant: "destructive",
      });
    }
  };

  const features = [
    {
      icon: Sparkles,
      title: "AI-Powered Listings",
      description:
        "Upload a photo and our AI generates descriptions, suggests fair prices, and categorizes your items automatically.",
    },
    {
      icon: TrendingUp,
      title: "Fair Market Pricing",
      description:
        "Get AI-recommended prices based on item condition, market trends, and campus demand.",
    },
    {
      icon: ShieldCheck,
      title: "Campus Verified",
      description:
        "Only university email addresses can join, ensuring a trusted community of students.",
    },
    {
      icon: Recycle,
      title: "Sustainable Impact",
      description:
        "Track your environmental impact. Every item reused is waste diverted from landfills.",
    },
  ];

  const stats = [
    { value: "5,000+", label: "Active Listings" },
    { value: "$250K", label: "Saved by Students" },
    { value: "12 tons", label: "Waste Prevented" },
    { value: "15+", label: "Campus Partners" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroBanner}
            alt="Students exchanging items on campus"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
        </div>

        <div className="container relative mx-auto px-4 py-20 md:py-32">
          <div className="max-w-2xl space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/20 px-4 py-2 text-sm font-medium text-accent">
              <Leaf className="h-4 w-4" />
              Sustainable Campus Marketplace
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-foreground leading-tight">
              Buy & Sell Used Items.{" "}
              <span className="text-primary">Save Money.</span>{" "}
              <span className="text-accent">Save the Planet.</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl">
              Join thousands of students trading textbooks, electronics, and
              more. Our AI makes listing easy—just snap a photo and we'll do the
              rest.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Link to="/marketplace">
                <Button variant="hero" size="xl" className="gap-2">
                  Browse Marketplace
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/sell">
                <Button variant="heroOutline" size="xl">
                  Start Selling
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-primary py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="text-center animate-fade-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="text-3xl md:text-4xl font-bold text-primary-foreground">
                  {stat.value}
                </div>
                <div className="text-sm text-primary-foreground/80 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-3xl eco-gradient p-8 md:p-16 text-center">
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <div className="flex justify-center">
                <div className="flex items-center gap-2 bg-primary-foreground/20 rounded-full px-4 py-2">
                  <Users className="h-5 w-5 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">
                    Join 10,000+ students
                  </span>
                </div>
              </div>

              <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground">
                Ready to Start Saving?
              </h2>
              <p className="text-primary-foreground/90">
                Sign up with your university email and start buying and selling
                today. It's free, fast, and good for the planet.
              </p>

              <Button
                variant="secondary"
                size="xl"
                className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                onClick={handleGetStarted}
              >
                Get Started with Google
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
