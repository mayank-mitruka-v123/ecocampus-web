import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  MapPin,
  Mail,
  MessageCircle,
  Share2,
  Heart,
  ShieldCheck,
  Loader2,
  Lock,
  Send,
  Check,
  CheckCheck,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { isWishlisted, toggleWishlist } from "@/lib/wishlist";
import { QRCodeCanvas } from "qrcode.react";

interface Item {
  id: string;
  title: string;
  description: string;
  category: string;
  price: string;
  location: string;
  image_url: string;
  seller_name: string;
  seller_email: string;
  meeting_date: string;
  meeting_time: string;
}

interface ChatMessage {
  id: number;
  text: string;
  sender: "me" | "seller";
  status?: "sending" | "sent" | "delivered";
}

const QUICK_MESSAGES = [
  "Is this item still available?",
  "Can we negotiate the price?",
  "When can we meet on campus?",
];

const ItemDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);

  const [wishlisted, setWishlisted] = useState(false);

  // Chat
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  // Share
  const [showShare, setShowShare] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    if (!id) return;

    fetch(`http://localhost/ecocampus/get-listing.php?id=${id}`)
      .then((res) => res.json())
      .then((data) => {
        setItem(data);
        setWishlisted(isWishlisted(data.id));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  const handleWishlist = () => {
    if (!item) return;
    toggleWishlist(item.id);
    setWishlisted(isWishlisted(item.id));
  };

  const sendMessage = (text: string) => {
    if (!text.trim()) return;

    const msg: ChatMessage = {
      id: Date.now(),
      text,
      sender: "me",
      status: "sending",
    };

    setMessages((prev) => [...prev, msg]);
    setInput("");

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id ? { ...m, status: "sent" } : m
        )
      );
    }, 500);

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id ? { ...m, status: "delivered" } : m
        )
      );

      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            text: "Yes, it’s available 🙂",
            sender: "seller",
          },
        ]);
      }, 1000);
    }, 1200);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Link to="/marketplace">
          <Button>Back to Marketplace</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link to="/marketplace" className="inline-flex mb-6">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <img
            src={`http://localhost/ecocampus/${item.image_url}`}
            className="rounded-xl object-cover"
            alt={item.title}
          />

          <div className="space-y-6">
            <Badge>{item.category}</Badge>
            <h1 className="text-3xl font-bold">{item.title}</h1>

            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {user ? item.location : "Login to view meetup location"}
            </div>

            <Card className="p-6">
              <span className="text-4xl font-bold text-primary">
                ₹{item.price}
              </span>
            </Card>

            <p>{item.description || "No description provided."}</p>

            {user ? (
              <>
                <Card className="p-4 bg-muted/40">
                  Meetup on <b>{item.meeting_date}</b> at{" "}
                  <b>{item.meeting_time}</b>
                </Card>

                <Card className="p-4">
                  <p className="font-semibold">{item.seller_name}</p>
                  <p className="text-sm flex items-center gap-1 text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    {item.seller_email}
                  </p>
                </Card>

                <div className="flex gap-3">
                  <Button className="flex-1 gap-2" onClick={() => setShowChat(true)}>
                    <MessageCircle className="h-5 w-5" />
                    Contact Seller
                  </Button>

                  <Button variant="outline" onClick={handleWishlist}>
                    <Heart
                      className={`h-5 w-5 ${
                        wishlisted ? "fill-red-500 text-red-500" : ""
                      }`}
                    />
                  </Button>

                  <Button variant="outline" onClick={() => setShowShare(true)}>
                    <Share2 className="h-5 w-5" />
                  </Button>
                </div>
              </>
            ) : (
              <Card className="p-6 border-dashed text-center space-y-3">
                <Lock className="mx-auto h-6 w-6 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Login to view seller details
                </p>
              </Card>
            )}

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="h-5 w-5 text-accent" />
              Meet safely on campus
            </div>
          </div>
        </div>
      </div>

      {/* CHAT MODAL */}
      {showChat && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <Card className="w-full max-w-md h-[80vh] flex flex-col">
            <div className="p-4 border-b flex justify-between">
              <p className="font-semibold">Chat with Seller</p>
              <Button size="icon" variant="ghost" onClick={() => setShowChat(false)}>
                <X />
              </Button>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[75%] ${
                    m.sender === "me" ? "ml-auto text-right" : ""
                  }`}
                >
                  <div className="bg-muted px-3 py-2 rounded-lg">
                    {m.text}
                  </div>
                  {m.sender === "me" && (
                    <div className="text-xs text-muted-foreground flex justify-end gap-1">
                      {m.status === "sent" && <Check size={12} />}
                      {m.status === "delivered" && <CheckCheck size={12} />}
                    </div>
                  )}
                </div>
              ))}

              {typing && (
                <p className="text-xs text-muted-foreground">
                  Seller is typing…
                </p>
              )}
            </div>

            <div className="p-3 border-t space-y-2">
              <div className="flex gap-2 flex-wrap">
                {QUICK_MESSAGES.map((q) => (
                  <Button
                    key={q}
                    size="sm"
                    variant="outline"
                    onClick={() => sendMessage(q)}
                  >
                    {q}
                  </Button>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message…"
                />
                <Button onClick={() => sendMessage(input)}>
                  <Send size={16} />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* SHARE MODAL */}
      {showShare && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <Card className="p-6 space-y-4 w-80">
            <h3 className="font-semibold">Share this listing</h3>
            <QRCodeCanvas value={shareUrl} size={180} />
            <Input value={shareUrl} readOnly />
            <Button onClick={() => navigator.clipboard.writeText(shareUrl)}>
              Copy Link
            </Button>
            <Button variant="ghost" onClick={() => setShowShare(false)}>
              Close
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ItemDetail;
