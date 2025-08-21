import { type Post, type InsertPost } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getPosts(filters?: { type?: string; search?: string; postalCode?: string }): Promise<Post[]>;
  getPost(id: string): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, post: Partial<InsertPost>): Promise<Post | undefined>;
  deletePost(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private posts: Map<string, Post>;

  constructor() {
    this.posts = new Map();
    
    // Add some initial posts for demonstration
    const samplePosts: Post[] = [
      {
        id: "1",
        type: "offer",
        title: "Revolutionary Solar Panel Cleaning System",
        description: "I've developed an automated cleaning system for solar panels that increases efficiency by 23%. Looking for manufacturing partners or investors interested in sustainable energy solutions.",
        authorName: "Michael Chen",
        postalCode: "94107",
        tags: "CleanTech, Solar, Innovation",
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      },
      {
        id: "2",
        type: "question",
        title: "Need advice on waterproofing electronics for marine applications",
        description: "I'm developing a navigation device for boats and need recommendations for waterproofing solutions that can withstand saltwater exposure. Any experts in marine electronics here?",
        authorName: "Sarah Rodriguez",
        postalCode: "33139",
        tags: "Electronics, Marine, Waterproofing",
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      },
      {
        id: "3",
        type: "job",
        title: "Seeking 3D printing specialist for custom furniture prototypes",
        description: "Design studio looking for experienced 3D printing specialist to create prototypes for modular furniture line. Must have experience with large-scale printing and various materials. Project duration: 3-4 months.",
        authorName: "Emma Thompson",
        postalCode: "10001",
        tags: "3D Printing, Furniture, Design",
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      },
      {
        id: "4",
        type: "offer",
        title: "Smart Urban Gardening System for Apartments",
        description: "Developed a hydroponic system that fits in apartment balconies with automated nutrient delivery and mobile app monitoring. Perfect for urban dwellers wanting fresh produce.",
        authorName: "David Park",
        postalCode: "90210",
        tags: "Agriculture, IoT, Sustainability",
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      },
    ];

    samplePosts.forEach(post => this.posts.set(post.id, post));
  }

  async getPosts(filters?: { type?: string; search?: string; postalCode?: string }): Promise<Post[]> {
    let posts = Array.from(this.posts.values());

    if (filters?.type && filters.type !== "all") {
      posts = posts.filter(post => post.type === filters.type);
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      posts = posts.filter(post => 
        post.title.toLowerCase().includes(searchLower) ||
        post.description.toLowerCase().includes(searchLower) ||
        post.tags?.toLowerCase().includes(searchLower)
      );
    }

    if (filters?.postalCode) {
      // Simple proximity filter - in a real app, you'd calculate distances
      posts = posts.filter(post => post.postalCode.startsWith(filters.postalCode!.substring(0, 3)));
    }

    // Sort by creation date, newest first
    return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const id = randomUUID();
    const post: Post = {
      ...insertPost,
      id,
      createdAt: new Date(),
    };
    this.posts.set(id, post);
    return post;
  }

  async updatePost(id: string, updateData: Partial<InsertPost>): Promise<Post | undefined> {
    const existingPost = this.posts.get(id);
    if (!existingPost) return undefined;

    const updatedPost: Post = {
      ...existingPost,
      ...updateData,
    };
    this.posts.set(id, updatedPost);
    return updatedPost;
  }

  async deletePost(id: string): Promise<boolean> {
    return this.posts.delete(id);
  }
}

export const storage = new MemStorage();
