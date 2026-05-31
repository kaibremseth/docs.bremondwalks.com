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
      app_settings: {
        Row: {
          app_label: string
          app_url: string
          app_visible: boolean
          brand_name: string
          created_at: string
          default_language: string
          discord_enabled: boolean
          discord_label: string
          discord_url: string
          discord_visible: boolean
          id: string
          kofi_community_enabled: boolean
          kofi_enabled: boolean
          kofi_footer_enabled: boolean
          kofi_label: string
          kofi_popup_button_text: string
          kofi_popup_delay: number
          kofi_popup_description: string
          kofi_popup_enabled: boolean
          kofi_popup_title: string
          kofi_url: string
          kofi_visible: boolean
          links_enabled: boolean
          links_hub_public_url: string
          tagline: string | null
          theme: string
          tiktok_label: string
          tiktok_url: string
          tiktok_visible: boolean
          updated_at: string
          website_label: string
          website_url: string
          website_visible: boolean
          youtube_channel_id: string | null
          youtube_label: string
          youtube_url: string
          youtube_visible: boolean
        }
        Insert: {
          app_label?: string
          app_url?: string
          app_visible?: boolean
          brand_name?: string
          created_at?: string
          default_language?: string
          discord_enabled?: boolean
          discord_label?: string
          discord_url?: string
          discord_visible?: boolean
          id?: string
          kofi_community_enabled?: boolean
          kofi_enabled?: boolean
          kofi_footer_enabled?: boolean
          kofi_label?: string
          kofi_popup_button_text?: string
          kofi_popup_delay?: number
          kofi_popup_description?: string
          kofi_popup_enabled?: boolean
          kofi_popup_title?: string
          kofi_url?: string
          kofi_visible?: boolean
          links_enabled?: boolean
          links_hub_public_url?: string
          tagline?: string | null
          theme?: string
          tiktok_label?: string
          tiktok_url?: string
          tiktok_visible?: boolean
          updated_at?: string
          website_label?: string
          website_url?: string
          website_visible?: boolean
          youtube_channel_id?: string | null
          youtube_label?: string
          youtube_url?: string
          youtube_visible?: boolean
        }
        Update: {
          app_label?: string
          app_url?: string
          app_visible?: boolean
          brand_name?: string
          created_at?: string
          default_language?: string
          discord_enabled?: boolean
          discord_label?: string
          discord_url?: string
          discord_visible?: boolean
          id?: string
          kofi_community_enabled?: boolean
          kofi_enabled?: boolean
          kofi_footer_enabled?: boolean
          kofi_label?: string
          kofi_popup_button_text?: string
          kofi_popup_delay?: number
          kofi_popup_description?: string
          kofi_popup_enabled?: boolean
          kofi_popup_title?: string
          kofi_url?: string
          kofi_visible?: boolean
          links_enabled?: boolean
          links_hub_public_url?: string
          tagline?: string | null
          theme?: string
          tiktok_label?: string
          tiktok_url?: string
          tiktok_visible?: boolean
          updated_at?: string
          website_label?: string
          website_url?: string
          website_visible?: boolean
          youtube_channel_id?: string | null
          youtube_label?: string
          youtube_url?: string
          youtube_visible?: boolean
        }
        Relationships: []
      }
      atmosphere_tags: {
        Row: {
          created_at: string
          id: string
          label: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          label: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          updated_at?: string
        }
        Relationships: []
      }
      discord_settings: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          last_seen_video_id: string | null
          post_completed: boolean
          post_planned: boolean
          post_youtube_link: boolean
          post_youtube_new: boolean
          updated_at: string
          webhook_url: string | null
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          last_seen_video_id?: string | null
          post_completed?: boolean
          post_planned?: boolean
          post_youtube_link?: boolean
          post_youtube_new?: boolean
          updated_at?: string
          webhook_url?: string | null
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          last_seen_video_id?: string | null
          post_completed?: boolean
          post_planned?: boolean
          post_youtube_link?: boolean
          post_youtube_new?: boolean
          updated_at?: string
          webhook_url?: string | null
        }
        Relationships: []
      }
      europe_trips: {
        Row: {
          cover_image_url: string | null
          created_at: string
          end_date: string | null
          id: string
          notes: string | null
          start_date: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          notes?: string | null
          start_date?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          notes?: string | null
          start_date?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      filming_tips: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          image_url: string | null
          tags: string[]
          title: string
          updated_at: string
        }
        Insert: {
          category?: string
          created_at?: string
          description: string
          id?: string
          image_url?: string | null
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      generated_outros: {
        Row: {
          background_url: string | null
          background_video_url: string | null
          city: string
          country: string
          created_at: string
          distance: string
          duration: string
          filmed_date: string
          id: string
          scene1_image_url: string | null
          scene2_image_url: string | null
          scene3_image_url: string | null
          scene4_image_url: string | null
          steps: string
          updated_at: string
          walk_type: string
        }
        Insert: {
          background_url?: string | null
          background_video_url?: string | null
          city?: string
          country?: string
          created_at?: string
          distance?: string
          duration?: string
          filmed_date?: string
          id?: string
          scene1_image_url?: string | null
          scene2_image_url?: string | null
          scene3_image_url?: string | null
          scene4_image_url?: string | null
          steps?: string
          updated_at?: string
          walk_type?: string
        }
        Update: {
          background_url?: string | null
          background_video_url?: string | null
          city?: string
          country?: string
          created_at?: string
          distance?: string
          duration?: string
          filmed_date?: string
          id?: string
          scene1_image_url?: string | null
          scene2_image_url?: string | null
          scene3_image_url?: string | null
          scene4_image_url?: string | null
          steps?: string
          updated_at?: string
          walk_type?: string
        }
        Relationships: []
      }
      generated_shorts: {
        Row: {
          atmosphere_labels: string[]
          city: string
          clip_end: number
          clip_start: number
          created_at: string
          crop_offset: number
          id: string
          source_name: string
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_url: string
        }
        Insert: {
          atmosphere_labels?: string[]
          city?: string
          clip_end?: number
          clip_start?: number
          created_at?: string
          crop_offset?: number
          id?: string
          source_name?: string
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url: string
        }
        Update: {
          atmosphere_labels?: string[]
          city?: string
          clip_end?: number
          clip_start?: number
          created_at?: string
          crop_offset?: number
          id?: string
          source_name?: string
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string
        }
        Relationships: []
      }
      generated_thumbnails: {
        Row: {
          atmosphere_labels: string[]
          background_url: string | null
          city: string
          created_at: string
          id: string
          image_url: string
          subtitle: string
          title: string
          updated_at: string
        }
        Insert: {
          atmosphere_labels?: string[]
          background_url?: string | null
          city?: string
          created_at?: string
          id?: string
          image_url: string
          subtitle?: string
          title?: string
          updated_at?: string
        }
        Update: {
          atmosphere_labels?: string[]
          background_url?: string | null
          city?: string
          created_at?: string
          id?: string
          image_url?: string
          subtitle?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      tours: {
        Row: {
          atmosphere_tags: string[] | null
          city: string
          country: string
          created_at: string
          custom_filming_tip: string | null
          distance_km: number | null
          duration_min: number | null
          filming_tip_id: string | null
          id: string
          notes: string | null
          status: string
          steps: number | null
          thumbnail_url: string | null
          title: string
          tour_date: string
          updated_at: string
          weather: string | null
          weather_icon: string | null
          youtube_url: string | null
        }
        Insert: {
          atmosphere_tags?: string[] | null
          city: string
          country: string
          created_at?: string
          custom_filming_tip?: string | null
          distance_km?: number | null
          duration_min?: number | null
          filming_tip_id?: string | null
          id?: string
          notes?: string | null
          status?: string
          steps?: number | null
          thumbnail_url?: string | null
          title: string
          tour_date: string
          updated_at?: string
          weather?: string | null
          weather_icon?: string | null
          youtube_url?: string | null
        }
        Update: {
          atmosphere_tags?: string[] | null
          city?: string
          country?: string
          created_at?: string
          custom_filming_tip?: string | null
          distance_km?: number | null
          duration_min?: number | null
          filming_tip_id?: string | null
          id?: string
          notes?: string | null
          status?: string
          steps?: number | null
          thumbnail_url?: string | null
          title?: string
          tour_date?: string
          updated_at?: string
          weather?: string | null
          weather_icon?: string | null
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tours_filming_tip_id_fkey"
            columns: ["filming_tip_id"]
            isOneToOne: false
            referencedRelation: "filming_tips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_legs: {
        Row: {
          arrival_city: string
          arrival_time: string | null
          booking_notes: string | null
          created_at: string
          departure_city: string
          departure_time: string | null
          id: string
          position: number
          status: string
          ticket_url: string | null
          transport_type: string
          trip_id: string
          updated_at: string
        }
        Insert: {
          arrival_city?: string
          arrival_time?: string | null
          booking_notes?: string | null
          created_at?: string
          departure_city?: string
          departure_time?: string | null
          id?: string
          position?: number
          status?: string
          ticket_url?: string | null
          transport_type?: string
          trip_id: string
          updated_at?: string
        }
        Update: {
          arrival_city?: string
          arrival_time?: string | null
          booking_notes?: string | null
          created_at?: string
          departure_city?: string
          departure_time?: string | null
          id?: string
          position?: number
          status?: string
          ticket_url?: string | null
          transport_type?: string
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_legs_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "europe_trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_stops: {
        Row: {
          area_notes: string | null
          atmosphere_goals: string[]
          blue_hour: string | null
          booking_confirmation: string | null
          check_in: string | null
          check_out: string | null
          city: string
          country: string
          created_at: string
          filming_date: string | null
          gear_checklist: string[]
          hotel_address: string | null
          hotel_name: string | null
          id: string
          inspiration_image_urls: string[]
          location_refs: string[]
          position: number
          route_name: string | null
          route_notes: string | null
          route_screenshot_urls: string[]
          status: string
          sunset_time: string | null
          trip_id: string
          updated_at: string
          walk_type: string | null
          walking_distance: string | null
          weather_notes: string | null
        }
        Insert: {
          area_notes?: string | null
          atmosphere_goals?: string[]
          blue_hour?: string | null
          booking_confirmation?: string | null
          check_in?: string | null
          check_out?: string | null
          city?: string
          country?: string
          created_at?: string
          filming_date?: string | null
          gear_checklist?: string[]
          hotel_address?: string | null
          hotel_name?: string | null
          id?: string
          inspiration_image_urls?: string[]
          location_refs?: string[]
          position?: number
          route_name?: string | null
          route_notes?: string | null
          route_screenshot_urls?: string[]
          status?: string
          sunset_time?: string | null
          trip_id: string
          updated_at?: string
          walk_type?: string | null
          walking_distance?: string | null
          weather_notes?: string | null
        }
        Update: {
          area_notes?: string | null
          atmosphere_goals?: string[]
          blue_hour?: string | null
          booking_confirmation?: string | null
          check_in?: string | null
          check_out?: string | null
          city?: string
          country?: string
          created_at?: string
          filming_date?: string | null
          gear_checklist?: string[]
          hotel_address?: string | null
          hotel_name?: string | null
          id?: string
          inspiration_image_urls?: string[]
          location_refs?: string[]
          position?: number
          route_name?: string | null
          route_notes?: string | null
          route_screenshot_urls?: string[]
          status?: string
          sunset_time?: string | null
          trip_id?: string
          updated_at?: string
          walk_type?: string | null
          walking_distance?: string | null
          weather_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trip_stops_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "europe_trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_uploads: {
        Row: {
          created_at: string
          editing_status: string
          id: string
          notes: string | null
          planned_upload_date: string | null
          stop_id: string | null
          thumbnail_status: string
          trip_id: string
          updated_at: string
          upload_status: string
          youtube_title_draft: string | null
        }
        Insert: {
          created_at?: string
          editing_status?: string
          id?: string
          notes?: string | null
          planned_upload_date?: string | null
          stop_id?: string | null
          thumbnail_status?: string
          trip_id: string
          updated_at?: string
          upload_status?: string
          youtube_title_draft?: string | null
        }
        Update: {
          created_at?: string
          editing_status?: string
          id?: string
          notes?: string | null
          planned_upload_date?: string | null
          stop_id?: string | null
          thumbnail_status?: string
          trip_id?: string
          updated_at?: string
          upload_status?: string
          youtube_title_draft?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trip_uploads_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "trip_stops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_uploads_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "europe_trips"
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
      youtube_videos: {
        Row: {
          channel_id: string | null
          created_at: string
          id: string
          published_at: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          url: string
          video_id: string
        }
        Insert: {
          channel_id?: string | null
          created_at?: string
          id?: string
          published_at?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          url: string
          video_id: string
        }
        Update: {
          channel_id?: string | null
          created_at?: string
          id?: string
          published_at?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          url?: string
          video_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
