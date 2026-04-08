"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";

interface Slide {
  id: string;
  image: string;
  title: string;
  description?: string;
};

interface HeroSliderProps {
  slides: Slide[];
};

export const HeroSlider = ({ slides }: HeroSliderProps) => {
  const validSlides = useMemo(() => slides.slice(0), [slides]);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (validSlides.length === 0) {
    return null;
  }

  const handleNextSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === validSlides.length - 1 ? 0 : prevIndex + 1,
    );
  };

  const handlePreviousSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? validSlides.length - 1 : prevIndex - 1,
    );
  };

  const handleSelectSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const currentSlide = validSlides[currentIndex];

  return (
    <section className="relative mx-auto w-full max-w-6xl">
      <div className="relative h-[300px] overflow-hidden rounded-2xl md:h-[420px]">
        <Image
          src={currentSlide.image}
          alt={currentSlide.title}
          fill
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/35" />

        <div className="absolute inset-x-0 bottom-0 z-10 p-6 text-white md:p-8">
          <h2 className="text-2xl font-semibold md:text-4xl">
            {currentSlide.title}
          </h2>
          {currentSlide.description ? (
            <p className="mt-2 max-w-2xl text-sm text-white/90 md:text-base">
              {currentSlide.description}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          aria-label="Предыдущий слайд"
          onClick={handlePreviousSlide}
          className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/30 p-3 text-white transition-colors hover:bg-black/50"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          aria-label="Следующий слайд"
          onClick={handleNextSlide}
          className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/30 p-3 text-white transition-colors hover:bg-black/50"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        {validSlides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Перейти к слайду ${index + 1}`}
            onClick={() => handleSelectSlide(index)}
            className={`h-3 w-3 rounded-full transition-all ${
              index === currentIndex ? "w-7 bg-slate-900" : "bg-slate-300"
            }`}
          />
        ))}
      </div>
    </section>
  );
};