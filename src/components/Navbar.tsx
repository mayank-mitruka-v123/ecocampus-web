import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Leaf,
  Menu,
  X,
  ShoppingBag,
  Plus,
  User,
  Heart,
} from "lucide-react";
import { useEffect, useState } from "react";
import { signInWithGoogle } from "@/lib/auth";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/use-toast";
import { getWishlist } from "@/lib/wishlist";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { toast } = useToast();

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/marketplace", label: "Marketplace" },
    { to: "/sell", label: "Sell", icon: Plus },
  ];

  const isActive = (path: string) => location.pathname === path;

  // 🔄 Sync wishlist count
  useEffect(() => {
    const updateWishlist = () => {
      setWishlistCount(getWishlist().length);
    };

    updateWishlist();
    window.addEventListener("storage", updateWishlist);
    return () => window.removeEventListener("storage", updateWishlist);
  }, []);

  // 🔐 Sign In
  const handleSignIn = async () => {
    try {
      const user = await signInWithGoogle();
      toast({
        title: "Signed in successfully 🎉",
        description: `Welcome ${user.displayName}`,
      });
    } catch (error: any) {
      toast({
        title: "Sign in failed ❌",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    }
  };

  // 🔓 Logout
  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Logged out",
        description: "You have been signed out successfully.",
      });
    } catch {
      toast({
        title: "Logout failed",
        variant: "destructive",
      });
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg eco-gradient flex items-center justify-center">
              <Leaf className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">EcoCampus</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to}>
                <Button
                  variant={isActive(link.to) ? "default" : "ghost"}
                  size="sm"
                  className="gap-1.5"
                >
                  {link.icon && <link.icon className="h-4 w-4" />}
                  {link.label}
                </Button>
              </Link>
            ))}
          </div>

          {/* Desktop Right */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/marketplace">
              <Button variant="ghost" size="icon">
                <ShoppingBag className="h-5 w-5" />
              </Button>
            </Link>

            {user && (
              <Link to="/wishlist" className="relative">
                <Button variant="ghost" size="icon">
                  <Heart className="h-5 w-5" />
                </Button>
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-3">
                {/* ✅ PROFILE LINK */}
                <Link to="/profile">
                  <img
                    src={user.photoURL || ""}
                    alt="profile"
                    className="h-8 w-8 rounded-full border cursor-pointer hover:ring-2 hover:ring-primary"
                  />
                </Link>

                {/* Logout */}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm">
                      Logout
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Logout from EcoCampus?
                      </AlertDialogTitle>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleLogout}>
                        Logout
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ) : (
              <Button onClick={handleSignIn} size="sm">
                <User className="h-4 w-4 mr-1" />
                Sign In
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X /> : <Menu />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setIsOpen(false)}
              >
                <Button className="w-full justify-start">
                  {link.label}
                </Button>
              </Link>
            ))}

            {user && (
              <>
                <Link to="/wishlist" onClick={() => setIsOpen(false)}>
                  <Button className="w-full justify-start gap-2">
                    <Heart className="h-4 w-4" />
                    Wishlist ({wishlistCount})
                  </Button>
                </Link>

                {/* ✅ PROFILE MENU ITEM */}
                <Link to="/profile" onClick={() => setIsOpen(false)}>
                  <Button className="w-full justify-start gap-2">
                    <User className="h-4 w-4" />
                    Profile
                  </Button>
                </Link>

                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            )}

            {!user && (
              <Button onClick={handleSignIn} className="w-full">
                Sign In
              </Button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
