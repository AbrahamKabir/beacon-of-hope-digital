export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      annual_reports: {
        Row: {
          created_at: string
          file_url: string | null
          highlights: Json
          id: string
          is_published: boolean
          summary: string | null
          title: string
          updated_at: string
          year: number
        }
        Insert: {
          created_at?: string
          file_url?: string | null
          highlights?: Json
          id?: string
          is_published?: boolean
          summary?: string | null
          title: string
          updated_at?: string
          year: number
        }
        Update: {
          created_at?: string
          file_url?: string | null
          highlights?: Json
          id?: string
          is_published?: boolean
          summary?: string | null
          title?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_address: string | null
          message: string
          name: string
          notes: string | null
          phone: string | null
          status: string
          subject: string | null
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          message: string
          name: string
          notes?: string | null
          phone?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          message?: string
          name?: string
          notes?: string | null
          phone?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      founder_profile: {
        Row: {
          bio_bn: string | null
          birthplace: string | null
          born_on: string | null
          created_at: string
          full_bio: string | null
          id: string
          is_active: boolean
          name: string
          name_bn: string | null
          portrait_alt: string | null
          portrait_url: string | null
          quote_bn: string | null
          role: string | null
          short_bio: string | null
          title_bn: string | null
          updated_at: string
        }
        Insert: {
          bio_bn?: string | null
          birthplace?: string | null
          born_on?: string | null
          created_at?: string
          full_bio?: string | null
          id?: string
          is_active?: boolean
          name: string
          name_bn?: string | null
          portrait_alt?: string | null
          portrait_url?: string | null
          quote_bn?: string | null
          role?: string | null
          short_bio?: string | null
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          bio_bn?: string | null
          birthplace?: string | null
          born_on?: string | null
          created_at?: string
          full_bio?: string | null
          id?: string
          is_active?: boolean
          name?: string
          name_bn?: string | null
          portrait_alt?: string | null
          portrait_url?: string | null
          quote_bn?: string | null
          role?: string | null
          short_bio?: string | null
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      gallery_albums: {
        Row: {
          cover_url: string | null
          created_at: string
          description: string | null
          description_bn: string | null
          id: string
          program_id: string | null
          published: boolean
          slug: string
          sort_order: number
          title: string
          title_bn: string | null
          updated_at: string
        }
        Insert: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          description_bn?: string | null
          id?: string
          program_id?: string | null
          published?: boolean
          slug: string
          sort_order?: number
          title: string
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          description_bn?: string | null
          id?: string
          program_id?: string | null
          published?: boolean
          slug?: string
          sort_order?: number
          title?: string
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_albums_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_items: {
        Row: {
          album_id: string
          alt_text: string | null
          caption: string | null
          caption_bn: string | null
          created_at: string
          id: string
          kind: string
          media_url: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          album_id: string
          alt_text?: string | null
          caption?: string | null
          caption_bn?: string | null
          created_at?: string
          id?: string
          kind?: string
          media_url: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          album_id?: string
          alt_text?: string | null
          caption?: string | null
          caption_bn?: string | null
          created_at?: string
          id?: string
          kind?: string
          media_url?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_items_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "gallery_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      home_hero_slides: {
        Row: {
          created_at: string
          cta_href: string | null
          cta_label: string | null
          cta_label_bn: string | null
          eyebrow: string | null
          id: string
          image_alt: string
          image_url: string
          is_published: boolean
          order_index: number
          subtitle: string | null
          subtitle_bn: string | null
          title: string
          title_bn: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          cta_label_bn?: string | null
          eyebrow?: string | null
          id?: string
          image_alt?: string
          image_url: string
          is_published?: boolean
          order_index?: number
          subtitle?: string | null
          subtitle_bn?: string | null
          title: string
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          cta_label_bn?: string | null
          eyebrow?: string | null
          id?: string
          image_alt?: string
          image_url?: string
          is_published?: boolean
          order_index?: number
          subtitle?: string | null
          subtitle_bn?: string | null
          title?: string
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      home_sections: {
        Row: {
          body: string | null
          body_bn: string | null
          created_at: string
          cta_href: string | null
          cta_label: string | null
          extra: Json
          eyebrow: string | null
          id: string
          is_published: boolean
          media_alt: string | null
          media_url: string | null
          section_key: string
          sort_order: number
          subtitle_bn: string | null
          title: string | null
          title_bn: string | null
          updated_at: string
          visible: boolean
        }
        Insert: {
          body?: string | null
          body_bn?: string | null
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          extra?: Json
          eyebrow?: string | null
          id?: string
          is_published?: boolean
          media_alt?: string | null
          media_url?: string | null
          section_key: string
          sort_order?: number
          subtitle_bn?: string | null
          title?: string | null
          title_bn?: string | null
          updated_at?: string
          visible?: boolean
        }
        Update: {
          body?: string | null
          body_bn?: string | null
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          extra?: Json
          eyebrow?: string | null
          id?: string
          is_published?: boolean
          media_alt?: string | null
          media_url?: string | null
          section_key?: string
          sort_order?: number
          subtitle_bn?: string | null
          title?: string | null
          title_bn?: string | null
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      impact_metrics: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          label: string
          label_bn: string | null
          order_index: number
          suffix: string | null
          suffix_bn: string | null
          updated_at: string
          value: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          label: string
          label_bn?: string | null
          order_index?: number
          suffix?: string | null
          suffix_bn?: string | null
          updated_at?: string
          value?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          label?: string
          label_bn?: string | null
          order_index?: number
          suffix?: string | null
          suffix_bn?: string | null
          updated_at?: string
          value?: number
        }
        Relationships: []
      }
      invites: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          role: Database["public"]["Enums"]["app_role"]
          status: string
          token: string
          updated_at: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          token?: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      login_attempts: {
        Row: {
          attempted_at: string
          email: string
          id: string
          ip_address: string
          success: boolean
        }
        Insert: {
          attempted_at?: string
          email: string
          id?: string
          ip_address: string
          success?: boolean
        }
        Update: {
          attempted_at?: string
          email?: string
          id?: string
          ip_address?: string
          success?: boolean
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          alt_text: string | null
          created_at: string
          filename: string
          id: string
          mime_type: string | null
          public_url: string
          section: string | null
          size_bytes: number | null
          storage_path: string
          tags: string[]
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          alt_text?: string | null
          created_at?: string
          filename: string
          id?: string
          mime_type?: string | null
          public_url: string
          section?: string | null
          size_bytes?: number | null
          storage_path: string
          tags?: string[]
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          filename?: string
          id?: string
          mime_type?: string | null
          public_url?: string
          section?: string | null
          size_bytes?: number | null
          storage_path?: string
          tags?: string[]
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      news_posts: {
        Row: {
          body: string | null
          body_bn: string | null
          category: string | null
          cover_alt: string | null
          cover_url: string | null
          created_at: string
          excerpt: string | null
          excerpt_bn: string | null
          id: string
          is_published: boolean
          program_id: string | null
          published_at: string
          slug: string
          title: string
          title_bn: string | null
          updated_at: string
        }
        Insert: {
          body?: string | null
          body_bn?: string | null
          category?: string | null
          cover_alt?: string | null
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          excerpt_bn?: string | null
          id?: string
          is_published?: boolean
          program_id?: string | null
          published_at?: string
          slug: string
          title: string
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          body?: string | null
          body_bn?: string | null
          category?: string | null
          cover_alt?: string | null
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          excerpt_bn?: string | null
          id?: string
          is_published?: boolean
          program_id?: string | null
          published_at?: string
          slug?: string
          title?: string
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_posts_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      page_sections: {
        Row: {
          body: string | null
          body_bn: string | null
          created_at: string
          cta_href: string | null
          cta_label: string | null
          extra: Json
          eyebrow: string | null
          id: string
          is_published: boolean
          media_alt: string | null
          media_url: string | null
          order_index: number
          page_key: string
          section_key: string
          subtitle_bn: string | null
          title: string | null
          title_bn: string | null
          updated_at: string
        }
        Insert: {
          body?: string | null
          body_bn?: string | null
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          extra?: Json
          eyebrow?: string | null
          id?: string
          is_published?: boolean
          media_alt?: string | null
          media_url?: string | null
          order_index?: number
          page_key: string
          section_key: string
          subtitle_bn?: string | null
          title?: string | null
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          body?: string | null
          body_bn?: string | null
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          extra?: Json
          eyebrow?: string | null
          id?: string
          is_published?: boolean
          media_alt?: string | null
          media_url?: string | null
          order_index?: number
          page_key?: string
          section_key?: string
          subtitle_bn?: string | null
          title?: string | null
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      programs: {
        Row: {
          body: string | null
          body_bn: string | null
          created_at: string
          features: Json
          gallery: Json
          hero_image_alt: string | null
          hero_image_url: string | null
          id: string
          is_published: boolean
          name: string
          order_index: number
          slug: string
          stats: Json
          summary_bn: string | null
          tagline: string | null
          title_bn: string | null
          updated_at: string
        }
        Insert: {
          body?: string | null
          body_bn?: string | null
          created_at?: string
          features?: Json
          gallery?: Json
          hero_image_alt?: string | null
          hero_image_url?: string | null
          id?: string
          is_published?: boolean
          name: string
          order_index?: number
          slug: string
          stats?: Json
          summary_bn?: string | null
          tagline?: string | null
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          body?: string | null
          body_bn?: string | null
          created_at?: string
          features?: Json
          gallery?: Json
          hero_image_alt?: string | null
          hero_image_url?: string | null
          id?: string
          is_published?: boolean
          name?: string
          order_index?: number
          slug?: string
          stats?: Json
          summary_bn?: string | null
          tagline?: string | null
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      security_audit_log: {
        Row: {
          created_at: string
          email: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      seo_settings: {
        Row: {
          canonical: string | null
          description: string | null
          description_bn: string | null
          jsonld: Json | null
          noindex: boolean
          og_image_url: string | null
          route_key: string
          title: string | null
          title_bn: string | null
          updated_at: string
        }
        Insert: {
          canonical?: string | null
          description?: string | null
          description_bn?: string | null
          jsonld?: Json | null
          noindex?: boolean
          og_image_url?: string | null
          route_key: string
          title?: string | null
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          canonical?: string | null
          description?: string | null
          description_bn?: string | null
          jsonld?: Json | null
          noindex?: boolean
          og_image_url?: string | null
          route_key?: string
          title?: string | null
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address: string | null
          address_bn: string | null
          emails: Json
          footer: Json
          id: number
          map_lat: number | null
          map_lng: number | null
          nav: Json
          phones: Json
          socials: Json
          updated_at: string
        }
        Insert: {
          address?: string | null
          address_bn?: string | null
          emails?: Json
          footer?: Json
          id?: number
          map_lat?: number | null
          map_lng?: number | null
          nav?: Json
          phones?: Json
          socials?: Json
          updated_at?: string
        }
        Update: {
          address?: string | null
          address_bn?: string | null
          emails?: Json
          footer?: Json
          id?: number
          map_lat?: number | null
          map_lng?: number | null
          nav?: Json
          phones?: Json
          socials?: Json
          updated_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          author: string
          author_bn: string | null
          avatar_url: string | null
          created_at: string
          featured: boolean
          id: string
          program_id: string | null
          published: boolean
          quote: string
          quote_bn: string | null
          role: string | null
          role_bn: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          author: string
          author_bn?: string | null
          avatar_url?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          program_id?: string | null
          published?: boolean
          quote: string
          quote_bn?: string | null
          role?: string | null
          role_bn?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          author?: string
          author_bn?: string | null
          avatar_url?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          program_id?: string | null
          published?: boolean
          quote?: string
          quote_bn?: string | null
          role?: string | null
          role_bn?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "testimonials_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      volunteer_applications: {
        Row: {
          availability: string | null
          city: string | null
          created_at: string
          email: string
          id: string
          interests: string[]
          ip_address: string | null
          message: string | null
          name: string
          notes: string | null
          phone: string | null
          skills: string | null
          status: string
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          availability?: string | null
          city?: string | null
          created_at?: string
          email: string
          id?: string
          interests?: string[]
          ip_address?: string | null
          message?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          skills?: string | null
          status?: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          availability?: string | null
          city?: string | null
          created_at?: string
          email?: string
          id?: string
          interests?: string[]
          ip_address?: string | null
          message?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          skills?: string | null
          status?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_invite: {
        Args: { _token: string }
        Returns: {
          assigned_role: Database["public"]["Enums"]["app_role"]
        }[]
      }
      admin_assign_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _target: string
        }
        Returns: undefined
      }
      admin_list_users_with_roles: {
        Args: never
        Returns: {
          created_at: string
          email: string
          last_sign_in_at: string
          roles: Database["public"]["Enums"]["app_role"][]
          user_id: string
        }[]
      }
      admin_revoke_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _target: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_at_least_admin: { Args: { _user_id: string }; Returns: boolean }
      is_content_editor: { Args: { _user_id: string }; Returns: boolean }
      my_roles: {
        Args: never
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      recent_login_failures: {
        Args: { _email: string; _ip: string }
        Returns: number
      }
      verify_invite: {
        Args: { _email: string; _token: string }
        Returns: {
          email: string
          expires_at: string
          role: Database["public"]["Enums"]["app_role"]
          valid: boolean
        }[]
      }
    }
    Enums: {
      app_role: "super_admin" | "admin" | "editor" | "viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "admin", "editor", "viewer"],
    },
  },
} as const
