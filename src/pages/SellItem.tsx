import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { format } from "date-fns";
import {
  CalendarIcon,
  ImagePlus,
  Sparkles,
  Loader2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

const categories = [
  "Textbooks",
  "Electronics",
  "Clothing",
  "Furniture",
  "Lab Equipment",
];

const conditions = ["New", "Like New", "Good", "Fair"];

// Allow today
const today = new Date();
today.setHours(0, 0, 0, 0);

// Time helpers
const hours = Array.from({ length: 12 }, (_, i) =>
  (i + 1).toString()
);
const minutes = Array.from({ length: 60 }, (_, i) =>
  i.toString().padStart(2, "0")
);

const SellItem = () => {
  const { toast } = useToast();
  const { user } = useAuth();

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    condition: "",
    price: "",
    location: "",
    meetingDate: undefined as Date | undefined,
    hour: "",
    minute: "",
    meridiem: "AM",
  });

  // IMAGE DROP
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    simulateAI();
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
  });

  const simulateAI = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setFormData((prev) => ({
        ...prev,
        title: "Organic Chemistry 8th Edition",
        category: "Textbooks",
        condition: "Good",
        price: "450",
      }));
      setIsAnalyzing(false);
      toast({
        title: "AI Analysis Complete ✨",
        description: "Listing details generated from your image.",
      });
    }, 1500);
  };

  // VALIDATION
  const validateForm = () => {
    if (!user) return "Login required";
    if (!imageFile) return "Image is required";
    if (!formData.title) return "Title is required";
    if (!formData.category) return "Category is required";
    if (!formData.condition) return "Condition is required";
    if (!formData.price) return "Price is required";
    if (!formData.location) return "Location is required";
    if (!formData.meetingDate) return "Meeting date is required";
    if (!formData.hour || !formData.minute)
      return "Meeting time is required";
    return null;
  };

  // Convert AM/PM → 24h
  const get24HourTime = () => {
    let hour = Number(formData.hour);
    if (formData.meridiem === "PM" && hour !== 12) hour += 12;
    if (formData.meridiem === "AM" && hour === 12) hour = 0;
    return `${hour.toString().padStart(2, "0")}:${formData.minute}:00`;
  };

  // SUBMIT
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const error = validateForm();
    if (error) {
      toast({ title: error, variant: "destructive" });
      return;
    }

    try {
      setIsSubmitting(true);

      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("category", formData.category);
      data.append("condition", formData.condition);
      data.append("price", formData.price);
      data.append("location", formData.location);
      data.append(
        "meeting_date",
        format(formData.meetingDate!, "yyyy-MM-dd")
      );
      data.append("meeting_time", get24HourTime());
      data.append("seller_uid", user!.uid);
      data.append("seller_name", user!.displayName || "");
      data.append("seller_email", user!.email || "");
      data.append("image", imageFile!);

      const res = await fetch(
        "http://localhost/ecocampus/add-listing.php",
        { method: "POST", body: data }
      );

      const json = await res.json();
      if (!json.success) throw new Error();

      toast({ title: "Listing posted 🎉" });

      setFormData({
        title: "",
        description: "",
        category: "",
        condition: "",
        price: "",
        location: "",
        meetingDate: undefined,
        hour: "",
        minute: "",
        meridiem: "AM",
      });
      setImageFile(null);
      setImagePreview(null);
    } catch {
      toast({ title: "Failed to post listing", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl py-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* IMAGE */}
        <Card className="p-6">
          <Label>Item Image *</Label>
          {!imagePreview ? (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer ${
                isDragActive ? "border-primary" : "border-border"
              }`}
            >
              <input {...getInputProps()} />
              <ImagePlus className="mx-auto mb-2" />
              Upload image
              <Badge className="mt-2">
                <Sparkles className="h-3 w-3 mr-1" /> AI analysis
              </Badge>
            </div>
          ) : (
            <div className="relative">
              <img src={imagePreview} className="rounded-xl" />
              <Button
                type="button"
                size="icon"
                variant="destructive"
                className="absolute top-2 right-2"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview(null);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </Card>

        <Input
          placeholder="Title *"
          value={formData.title}
          onChange={(e) =>
            setFormData({ ...formData, title: e.target.value })
          }
        />

        <Textarea
          placeholder="Description (optional)"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
        />

        {/* CATEGORY */}
        <Select
          value={formData.category}
          onValueChange={(v) =>
            setFormData({ ...formData, category: v })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select category *" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* CONDITION */}
        <Select
          value={formData.condition}
          onValueChange={(v) =>
            setFormData({ ...formData, condition: v })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Condition *" />
          </SelectTrigger>
          <SelectContent>
            {conditions.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* PRICE */}
        <div className="relative">
          <span className="absolute left-3 top-2.5">₹</span>
          <Input
            type="number"
            className="pl-8"
            placeholder="Price *"
            value={formData.price}
            onChange={(e) =>
              setFormData({ ...formData, price: e.target.value })
            }
          />
        </div>

        <Input
          placeholder="Meetup location *"
          value={formData.location}
          onChange={(e) =>
            setFormData({ ...formData, location: e.target.value })
          }
        />

        {/* DATE & TIME */}
        <div className="grid grid-cols-2 gap-4">
          {/* DATE */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="justify-start">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formData.meetingDate
                  ? format(formData.meetingDate, "PPP")
                  : "Pick date *"}
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <Calendar
                mode="single"
                selected={formData.meetingDate}
                onSelect={(d) =>
                  setFormData({ ...formData, meetingDate: d! })
                }
                disabled={(d) => d < today}
              />
            </PopoverContent>
          </Popover>

          {/* TIME (AM/PM) */}
          <div className="grid grid-cols-3 gap-2">
            <Select
              value={formData.hour}
              onValueChange={(v) =>
                setFormData({ ...formData, hour: v })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="HH" />
              </SelectTrigger>
              <SelectContent>
                {hours.map((h) => (
                  <SelectItem key={h} value={h}>
                    {h}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={formData.minute}
              onValueChange={(v) =>
                setFormData({ ...formData, minute: v })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="MM" />
              </SelectTrigger>
              <SelectContent>
                {minutes.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={formData.meridiem}
              onValueChange={(v) =>
                setFormData({ ...formData, meridiem: v })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AM">AM</SelectItem>
                <SelectItem value="PM">PM</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="animate-spin" />
          ) : (
            "Post Listing"
          )}
        </Button>
      </form>
    </div>
  );
};

export default SellItem;
