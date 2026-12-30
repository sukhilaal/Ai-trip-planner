import React from "react";
import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export const NotFoundPage: React.FC = () => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
    <Compass className="mb-4 h-12 w-12 text-primary" />
    <h1 className="font-display text-5xl font-extrabold">404</h1>
    <p className="mt-2 text-lg text-muted-foreground">
      Looks like you wandered off the map.
    </p>
    <Button className="mt-6" asChild>
      <Link to="/">Return Home</Link>
    </Button>
  </div>
);
