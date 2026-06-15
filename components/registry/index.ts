import Hero from "@/components/registry/Hero";
import FeatureGrid from "@/components/registry/FeatureGrid";
import ArticleList from "@/components/registry/ArticleList";
import FAQ from "@/components/registry/FAQ";
import Calculator from "@/components/registry/Calculator";
import CTA from "@/components/registry/CTA";
import Timeline from "@/components/registry/Timeline";
import SupportChat from "@/components/registry/SupportChat";
import ContactForm from "@/components/registry/ContactForm";
import type { ComponentType } from "@finpilot/framework/types/schema";

export const registry: Record<ComponentType, React.ComponentType<any>> = {
  Hero,
  FeatureGrid,
  ArticleList,
  FAQ,
  Calculator,
  CTA,
  Timeline,
  SupportChat,
  ContactForm
};
