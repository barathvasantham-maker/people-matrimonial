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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      action_permissions: {
        Row: {
          action_key: string
          allowed: boolean
          id: string
          role: Database["public"]["Enums"]["app_role"]
          scope_json: Json | null
        }
        Insert: {
          action_key: string
          allowed?: boolean
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          scope_json?: Json | null
        }
        Update: {
          action_key?: string
          allowed?: boolean
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          scope_json?: Json | null
        }
        Relationships: []
      }
      admin_employees: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          is_enabled: boolean | null
          kyc_status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          is_enabled?: boolean | null
          kyc_status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_enabled?: boolean | null
          kyc_status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_employees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      agents_overrides: {
        Row: {
          agent_user_id: string
          commission_pct: number
          created_at: string
          id: string
          updated_at: string
        }
        Insert: {
          agent_user_id: string
          commission_pct: number
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          agent_user_id?: string
          commission_pct?: number
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agents_overrides_agent_user_id_fkey"
            columns: ["agent_user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          diff_json: Json | null
          entity: string
          entity_id: string | null
          id: string
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          diff_json?: Json | null
          entity: string
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          diff_json?: Json | null
          entity?: string
          entity_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      castes: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_caste_id: string | null
          religion_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_caste_id?: string | null
          religion_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_caste_id?: string | null
          religion_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "castes_parent_caste_id_fkey"
            columns: ["parent_caste_id"]
            isOneToOne: false
            referencedRelation: "castes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "castes_religion_id_fkey"
            columns: ["religion_id"]
            isOneToOne: false
            referencedRelation: "religions_new"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          chat_id: string
          created_at: string
          id: string
          is_flagged: boolean
          is_read: boolean
          message_text: string
          message_type: Database["public"]["Enums"]["message_type"]
          sender_id: string
        }
        Insert: {
          chat_id: string
          created_at?: string
          id?: string
          is_flagged?: boolean
          is_read?: boolean
          message_text: string
          message_type?: Database["public"]["Enums"]["message_type"]
          sender_id: string
        }
        Update: {
          chat_id?: string
          created_at?: string
          id?: string
          is_flagged?: boolean
          is_read?: boolean
          message_text?: string
          message_type?: Database["public"]["Enums"]["message_type"]
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_moderation_logs: {
        Row: {
          chat_id: string
          created_at: string
          id: string
          message_id: string | null
          original_content: string | null
          reason: string
          sender_id: string
        }
        Insert: {
          chat_id: string
          created_at?: string
          id?: string
          message_id?: string | null
          original_content?: string | null
          reason: string
          sender_id: string
        }
        Update: {
          chat_id?: string
          created_at?: string
          id?: string
          message_id?: string | null
          original_content?: string | null
          reason?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_moderation_logs_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_moderation_logs_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      chats: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          last_message_at: string
          user_a: string
          user_b: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          last_message_at?: string
          user_a: string
          user_b: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          last_message_at?: string
          user_a?: string
          user_b?: string
        }
        Relationships: []
      }
      christian_denomination_master: {
        Row: {
          created_at: string | null
          denomination_name: string
          id: string
          is_active: boolean | null
        }
        Insert: {
          created_at?: string | null
          denomination_name: string
          id?: string
          is_active?: boolean | null
        }
        Update: {
          created_at?: string | null
          denomination_name?: string
          id?: string
          is_active?: boolean | null
        }
        Relationships: []
      }
      christian_subdivisions: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      configs: {
        Row: {
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
          value_json: Json
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          value_json: Json
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          value_json?: Json
        }
        Relationships: []
      }
      contact_unlocks: {
        Row: {
          buyer_user_id: string
          created_at: string
          currency: string
          id: string
          managed_by_agent_id: string | null
          payment_order_id: string | null
          payment_receipt_id: string | null
          price_minor_units: number
          profile_id: string
          provider: Database["public"]["Enums"]["payment_provider"]
          status: Database["public"]["Enums"]["payment_status"]
          unlocked_at: string | null
        }
        Insert: {
          buyer_user_id: string
          created_at?: string
          currency?: string
          id?: string
          managed_by_agent_id?: string | null
          payment_order_id?: string | null
          payment_receipt_id?: string | null
          price_minor_units: number
          profile_id: string
          provider: Database["public"]["Enums"]["payment_provider"]
          status?: Database["public"]["Enums"]["payment_status"]
          unlocked_at?: string | null
        }
        Update: {
          buyer_user_id?: string
          created_at?: string
          currency?: string
          id?: string
          managed_by_agent_id?: string | null
          payment_order_id?: string | null
          payment_receipt_id?: string | null
          price_minor_units?: number
          profile_id?: string
          provider?: Database["public"]["Enums"]["payment_provider"]
          status?: Database["public"]["Enums"]["payment_status"]
          unlocked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_unlocks_buyer_user_id_fkey"
            columns: ["buyer_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_unlocks_managed_by_agent_id_fkey"
            columns: ["managed_by_agent_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_unlocks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_unlocks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      countries: {
        Row: {
          code: string
          created_at: string | null
          id: string
          name: string
          phone_code: string
        }
        Insert: {
          code: string
          created_at?: string | null
          id?: string
          name: string
          phone_code: string
        }
        Update: {
          code?: string
          created_at?: string | null
          id?: string
          name?: string
          phone_code?: string
        }
        Relationships: []
      }
      countries_new: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          iso_code: string | null
          name: string
          phone_code: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          iso_code?: string | null
          name: string
          phone_code?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          iso_code?: string | null
          name?: string
          phone_code?: string | null
        }
        Relationships: []
      }
      deletion_requests: {
        Row: {
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          reason: string | null
          requested_by: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        Insert: {
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          reason?: string | null
          requested_by: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          reason?: string | null
          requested_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "deletion_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deletion_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      districts: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          state_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          state_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          state_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "districts_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      dosham_master: {
        Row: {
          created_at: string | null
          dosham_name: string
          id: string
          is_active: boolean | null
        }
        Insert: {
          created_at?: string | null
          dosham_name: string
          id?: string
          is_active?: boolean | null
        }
        Update: {
          created_at?: string | null
          dosham_name?: string
          id?: string
          is_active?: boolean | null
        }
        Relationships: []
      }
      education_levels: {
        Row: {
          created_at: string | null
          group_name: string
          id: string
          is_active: boolean | null
          name: string
          sort_order: number | null
        }
        Insert: {
          created_at?: string | null
          group_name: string
          id?: string
          is_active?: boolean | null
          name: string
          sort_order?: number | null
        }
        Update: {
          created_at?: string | null
          group_name?: string
          id?: string
          is_active?: boolean | null
          name?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      hindu_castes: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      indian_states: {
        Row: {
          created_at: string | null
          id: string
          state_code: string
          state_name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          state_code: string
          state_name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          state_code?: string
          state_name?: string
        }
        Relationships: []
      }
      interests: {
        Row: {
          created_at: string
          id: string
          message: string | null
          receiver_profile_id: string
          responded_at: string | null
          sender_user_id: string
          status: Database["public"]["Enums"]["interest_status"]
        }
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          receiver_profile_id: string
          responded_at?: string | null
          sender_user_id: string
          status?: Database["public"]["Enums"]["interest_status"]
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          receiver_profile_id?: string
          responded_at?: string | null
          sender_user_id?: string
          status?: Database["public"]["Enums"]["interest_status"]
        }
        Relationships: [
          {
            foreignKeyName: "interests_receiver_profile_id_fkey"
            columns: ["receiver_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interests_receiver_profile_id_fkey"
            columns: ["receiver_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      jain_subcaste_master: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          subcaste_name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          subcaste_name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          subcaste_name?: string
        }
        Relationships: []
      }
      languages: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      local_bodies: {
        Row: {
          created_at: string | null
          district_id: string | null
          id: string
          is_active: boolean | null
          name: string
          pin_code: string | null
          type: string | null
        }
        Insert: {
          created_at?: string | null
          district_id?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          pin_code?: string | null
          type?: string | null
        }
        Update: {
          created_at?: string | null
          district_id?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          pin_code?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "local_bodies_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      locations_master: {
        Row: {
          created_at: string | null
          district_name: string | null
          district_short_code: string | null
          id: string
          state_code: string
          state_name: string
          state_type: string
        }
        Insert: {
          created_at?: string | null
          district_name?: string | null
          district_short_code?: string | null
          id?: string
          state_code: string
          state_name: string
          state_type: string
        }
        Update: {
          created_at?: string | null
          district_name?: string | null
          district_short_code?: string | null
          id?: string
          state_code?: string
          state_name?: string
          state_type?: string
        }
        Relationships: []
      }
      mother_tongue_master: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      muslim_subdivision_master: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          subdivision_name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          subdivision_name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          subdivision_name?: string
        }
        Relationships: []
      }
      muslim_subdivisions: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      nakshatras: {
        Row: {
          created_at: string | null
          id: string
          name: string
          tamil_name: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          tamil_name?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          tamil_name?: string | null
        }
        Relationships: []
      }
      nakshatras_new: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          name_tamil: string | null
          order_index: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          name_tamil?: string | null
          order_index?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          name_tamil?: string | null
          order_index?: number | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          related_chat_id: string | null
          related_interest_id: string | null
          related_profile_id: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          related_chat_id?: string | null
          related_interest_id?: string | null
          related_profile_id?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          related_chat_id?: string | null
          related_interest_id?: string | null
          related_profile_id?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_related_chat_id_fkey"
            columns: ["related_chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_related_interest_id_fkey"
            columns: ["related_interest_id"]
            isOneToOne: false
            referencedRelation: "interests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_related_profile_id_fkey"
            columns: ["related_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_related_profile_id_fkey"
            columns: ["related_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      occupations: {
        Row: {
          category: string
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        Insert: {
          category: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          category?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      parsi_jewish_master: {
        Row: {
          community_name: string
          created_at: string | null
          id: string
          is_active: boolean | null
        }
        Insert: {
          community_name: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
        }
        Update: {
          community_name?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          created_at: string
          id: string
          order_id: string
          provider: Database["public"]["Enums"]["payment_provider"]
          raw_webhook_json: Json | null
          signature_json: Json | null
          status: Database["public"]["Enums"]["payment_status"]
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          provider: Database["public"]["Enums"]["payment_provider"]
          raw_webhook_json?: Json | null
          signature_json?: Json | null
          status: Database["public"]["Enums"]["payment_status"]
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          provider?: Database["public"]["Enums"]["payment_provider"]
          raw_webhook_json?: Json | null
          signature_json?: Json | null
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Relationships: []
      }
      payments_meta: {
        Row: {
          amount_minor_units: number
          buyer_user_id: string
          created_at: string
          currency: string
          order_id: string
          profile_id: string
        }
        Insert: {
          amount_minor_units: number
          buyer_user_id: string
          created_at?: string
          currency?: string
          order_id: string
          profile_id: string
        }
        Update: {
          amount_minor_units?: number
          buyer_user_id?: string
          created_at?: string
          currency?: string
          order_id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_meta_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_meta_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_requests: {
        Row: {
          admin_note: string | null
          agent_user_id: string
          amount_minor_units: number
          bank_account: string | null
          bank_ifsc: string | null
          created_at: string
          currency: string
          id: string
          payout_method: Database["public"]["Enums"]["payout_method"]
          processed_at: string | null
          status: Database["public"]["Enums"]["payout_status"]
          upi_id: string | null
        }
        Insert: {
          admin_note?: string | null
          agent_user_id: string
          amount_minor_units: number
          bank_account?: string | null
          bank_ifsc?: string | null
          created_at?: string
          currency?: string
          id?: string
          payout_method: Database["public"]["Enums"]["payout_method"]
          processed_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
          upi_id?: string | null
        }
        Update: {
          admin_note?: string | null
          agent_user_id?: string
          amount_minor_units?: number
          bank_account?: string | null
          bank_ifsc?: string | null
          created_at?: string
          currency?: string
          id?: string
          payout_method?: Database["public"]["Enums"]["payout_method"]
          processed_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
          upi_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payout_requests_agent_user_id_fkey"
            columns: ["agent_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      photo_moderation_queue: {
        Row: {
          created_at: string
          id: string
          image_url: string
          profile_id: string
          reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_by: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          profile_id: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_by: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          profile_id?: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_moderation_queue_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_moderation_queue_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_moderation_queue_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_moderation_queue_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      preferences: {
        Row: {
          castes: string[] | null
          cities: string[] | null
          countries: string[] | null
          created_at: string
          education_levels: string[] | null
          has_horoscope: boolean | null
          id: string
          marital_statuses: string[] | null
          max_age: number | null
          max_height: number | null
          min_age: number | null
          min_height: number | null
          mother_tongue_ids: string[] | null
          professions: string[] | null
          religions: string[] | null
          states: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          castes?: string[] | null
          cities?: string[] | null
          countries?: string[] | null
          created_at?: string
          education_levels?: string[] | null
          has_horoscope?: boolean | null
          id?: string
          marital_statuses?: string[] | null
          max_age?: number | null
          max_height?: number | null
          min_age?: number | null
          min_height?: number | null
          mother_tongue_ids?: string[] | null
          professions?: string[] | null
          religions?: string[] | null
          states?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          castes?: string[] | null
          cities?: string[] | null
          countries?: string[] | null
          created_at?: string
          education_levels?: string[] | null
          has_horoscope?: boolean | null
          id?: string
          marital_statuses?: string[] | null
          max_age?: number | null
          max_height?: number | null
          min_age?: number | null
          min_height?: number | null
          mother_tongue_ids?: string[] | null
          professions?: string[] | null
          religions?: string[] | null
          states?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_change_requests: {
        Row: {
          change_json: Json
          created_at: string
          id: string
          profile_id: string
          reason: string | null
          requested_by: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        Insert: {
          change_json: Json
          created_at?: string
          id?: string
          profile_id: string
          reason?: string | null
          requested_by: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          change_json?: Json
          created_at?: string
          id?: string
          profile_id?: string
          reason?: string | null
          requested_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_change_requests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_change_requests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_change_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_change_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_views: {
        Row: {
          id: string
          profile_id: string
          viewed_at: string
          viewer_user_id: string
        }
        Insert: {
          id?: string
          profile_id: string
          viewed_at?: string
          viewer_user_id: string
        }
        Update: {
          id?: string
          profile_id?: string
          viewed_at?: string
          viewer_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_views_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_views_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_views_viewer_user_id_fkey"
            columns: ["viewer_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          about: string | null
          additional_education_details: string | null
          annual_income_range: string | null
          assets: string | null
          astrology_chart_url: string | null
          brothers_married: number | null
          brothers_married_children: number | null
          brothers_unmarried: number | null
          caste: string | null
          caste_id: string | null
          children_status: Database["public"]["Enums"]["children_status"] | null
          christian_denomination_id: string | null
          christian_subdivision: string | null
          city: string | null
          contact_email: string | null
          contact_phone: string | null
          contact_whatsapp: string | null
          country: string | null
          country_id: string | null
          created_at: string
          date_of_birth: string
          district_id: string | null
          dosham_id: string | null
          drinking_habit: Database["public"]["Enums"]["drinking_habit"] | null
          education: string | null
          education_id: string | null
          family_details: Json | null
          family_members: number | null
          father_status: string | null
          food_preference: Database["public"]["Enums"]["food_preference"] | null
          full_name: string | null
          gender: Database["public"]["Enums"]["gender"]
          gothram: string | null
          height_cm: number | null
          horoscope_data: Json | null
          id: string
          income_range: string | null
          is_nri: boolean | null
          jain_subcaste_id: string | null
          languages: string[] | null
          living_with_family: boolean | null
          local_body_id: string | null
          managed_by_agent_id: string | null
          marital_status: Database["public"]["Enums"]["marital_status"]
          mother_status: string | null
          mother_tongue: string | null
          mother_tongue_id: string | null
          muslim_subdivision: string | null
          muslim_subdivision_id: string | null
          nakshatra: string | null
          nakshatra_id: string | null
          native_city: string | null
          native_country_id: string | null
          native_district_id: string | null
          native_local_body_id: string | null
          native_state: string | null
          native_state_id: string | null
          occupation_details: string | null
          occupation_id: string | null
          owner_user_id: string
          parsi_jewish_id: string | null
          photos: string[] | null
          physical_condition: string | null
          privacy: Database["public"]["Enums"]["privacy_level"]
          profession: string | null
          profile_created_by: string | null
          profile_display_id: string | null
          rasi_id: string | null
          rassi: string | null
          religion: string | null
          religion_id: string | null
          siblings_details: Json | null
          siblings_female: number | null
          siblings_male: number | null
          sisters_married: number | null
          sisters_married_children: number | null
          sisters_unmarried: number | null
          smoking_habit: Database["public"]["Enums"]["smoking_habit"] | null
          state: string | null
          state_id: string | null
          status: Database["public"]["Enums"]["profile_status"]
          sub_caste_id: string | null
          subcaste: string | null
          updated_at: string
          user_display_id: string | null
          video_url: string | null
        }
        Insert: {
          about?: string | null
          additional_education_details?: string | null
          annual_income_range?: string | null
          assets?: string | null
          astrology_chart_url?: string | null
          brothers_married?: number | null
          brothers_married_children?: number | null
          brothers_unmarried?: number | null
          caste?: string | null
          caste_id?: string | null
          children_status?:
            | Database["public"]["Enums"]["children_status"]
            | null
          christian_denomination_id?: string | null
          christian_subdivision?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          contact_whatsapp?: string | null
          country?: string | null
          country_id?: string | null
          created_at?: string
          date_of_birth: string
          district_id?: string | null
          dosham_id?: string | null
          drinking_habit?: Database["public"]["Enums"]["drinking_habit"] | null
          education?: string | null
          education_id?: string | null
          family_details?: Json | null
          family_members?: number | null
          father_status?: string | null
          food_preference?:
            | Database["public"]["Enums"]["food_preference"]
            | null
          full_name?: string | null
          gender: Database["public"]["Enums"]["gender"]
          gothram?: string | null
          height_cm?: number | null
          horoscope_data?: Json | null
          id?: string
          income_range?: string | null
          is_nri?: boolean | null
          jain_subcaste_id?: string | null
          languages?: string[] | null
          living_with_family?: boolean | null
          local_body_id?: string | null
          managed_by_agent_id?: string | null
          marital_status: Database["public"]["Enums"]["marital_status"]
          mother_status?: string | null
          mother_tongue?: string | null
          mother_tongue_id?: string | null
          muslim_subdivision?: string | null
          muslim_subdivision_id?: string | null
          nakshatra?: string | null
          nakshatra_id?: string | null
          native_city?: string | null
          native_country_id?: string | null
          native_district_id?: string | null
          native_local_body_id?: string | null
          native_state?: string | null
          native_state_id?: string | null
          occupation_details?: string | null
          occupation_id?: string | null
          owner_user_id: string
          parsi_jewish_id?: string | null
          photos?: string[] | null
          physical_condition?: string | null
          privacy?: Database["public"]["Enums"]["privacy_level"]
          profession?: string | null
          profile_created_by?: string | null
          profile_display_id?: string | null
          rasi_id?: string | null
          rassi?: string | null
          religion?: string | null
          religion_id?: string | null
          siblings_details?: Json | null
          siblings_female?: number | null
          siblings_male?: number | null
          sisters_married?: number | null
          sisters_married_children?: number | null
          sisters_unmarried?: number | null
          smoking_habit?: Database["public"]["Enums"]["smoking_habit"] | null
          state?: string | null
          state_id?: string | null
          status?: Database["public"]["Enums"]["profile_status"]
          sub_caste_id?: string | null
          subcaste?: string | null
          updated_at?: string
          user_display_id?: string | null
          video_url?: string | null
        }
        Update: {
          about?: string | null
          additional_education_details?: string | null
          annual_income_range?: string | null
          assets?: string | null
          astrology_chart_url?: string | null
          brothers_married?: number | null
          brothers_married_children?: number | null
          brothers_unmarried?: number | null
          caste?: string | null
          caste_id?: string | null
          children_status?:
            | Database["public"]["Enums"]["children_status"]
            | null
          christian_denomination_id?: string | null
          christian_subdivision?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          contact_whatsapp?: string | null
          country?: string | null
          country_id?: string | null
          created_at?: string
          date_of_birth?: string
          district_id?: string | null
          dosham_id?: string | null
          drinking_habit?: Database["public"]["Enums"]["drinking_habit"] | null
          education?: string | null
          education_id?: string | null
          family_details?: Json | null
          family_members?: number | null
          father_status?: string | null
          food_preference?:
            | Database["public"]["Enums"]["food_preference"]
            | null
          full_name?: string | null
          gender?: Database["public"]["Enums"]["gender"]
          gothram?: string | null
          height_cm?: number | null
          horoscope_data?: Json | null
          id?: string
          income_range?: string | null
          is_nri?: boolean | null
          jain_subcaste_id?: string | null
          languages?: string[] | null
          living_with_family?: boolean | null
          local_body_id?: string | null
          managed_by_agent_id?: string | null
          marital_status?: Database["public"]["Enums"]["marital_status"]
          mother_status?: string | null
          mother_tongue?: string | null
          mother_tongue_id?: string | null
          muslim_subdivision?: string | null
          muslim_subdivision_id?: string | null
          nakshatra?: string | null
          nakshatra_id?: string | null
          native_city?: string | null
          native_country_id?: string | null
          native_district_id?: string | null
          native_local_body_id?: string | null
          native_state?: string | null
          native_state_id?: string | null
          occupation_details?: string | null
          occupation_id?: string | null
          owner_user_id?: string
          parsi_jewish_id?: string | null
          photos?: string[] | null
          physical_condition?: string | null
          privacy?: Database["public"]["Enums"]["privacy_level"]
          profession?: string | null
          profile_created_by?: string | null
          profile_display_id?: string | null
          rasi_id?: string | null
          rassi?: string | null
          religion?: string | null
          religion_id?: string | null
          siblings_details?: Json | null
          siblings_female?: number | null
          siblings_male?: number | null
          sisters_married?: number | null
          sisters_married_children?: number | null
          sisters_unmarried?: number | null
          smoking_habit?: Database["public"]["Enums"]["smoking_habit"] | null
          state?: string | null
          state_id?: string | null
          status?: Database["public"]["Enums"]["profile_status"]
          sub_caste_id?: string | null
          subcaste?: string | null
          updated_at?: string
          user_display_id?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_caste_id_fkey"
            columns: ["caste_id"]
            isOneToOne: false
            referencedRelation: "castes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_christian_denomination_id_fkey"
            columns: ["christian_denomination_id"]
            isOneToOne: false
            referencedRelation: "christian_denomination_master"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries_new"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_dosham_id_fkey"
            columns: ["dosham_id"]
            isOneToOne: false
            referencedRelation: "dosham_master"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_education_id_fkey"
            columns: ["education_id"]
            isOneToOne: false
            referencedRelation: "education_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_jain_subcaste_id_fkey"
            columns: ["jain_subcaste_id"]
            isOneToOne: false
            referencedRelation: "jain_subcaste_master"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_local_body_id_fkey"
            columns: ["local_body_id"]
            isOneToOne: false
            referencedRelation: "local_bodies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_managed_by_agent_id_fkey"
            columns: ["managed_by_agent_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_mother_tongue_id_fkey"
            columns: ["mother_tongue_id"]
            isOneToOne: false
            referencedRelation: "mother_tongue_master"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_muslim_subdivision_id_fkey"
            columns: ["muslim_subdivision_id"]
            isOneToOne: false
            referencedRelation: "muslim_subdivision_master"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_nakshatra_id_fkey"
            columns: ["nakshatra_id"]
            isOneToOne: false
            referencedRelation: "nakshatras_new"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_native_country_id_fkey"
            columns: ["native_country_id"]
            isOneToOne: false
            referencedRelation: "countries_new"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_native_district_id_fkey"
            columns: ["native_district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_native_local_body_id_fkey"
            columns: ["native_local_body_id"]
            isOneToOne: false
            referencedRelation: "local_bodies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_native_state_id_fkey"
            columns: ["native_state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_occupation_id_fkey"
            columns: ["occupation_id"]
            isOneToOne: false
            referencedRelation: "occupations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_parsi_jewish_id_fkey"
            columns: ["parsi_jewish_id"]
            isOneToOne: false
            referencedRelation: "parsi_jewish_master"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_rasi_id_fkey"
            columns: ["rasi_id"]
            isOneToOne: false
            referencedRelation: "rasis_new"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_religion_id_fkey"
            columns: ["religion_id"]
            isOneToOne: false
            referencedRelation: "religions_new"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_sub_caste_id_fkey"
            columns: ["sub_caste_id"]
            isOneToOne: false
            referencedRelation: "castes"
            referencedColumns: ["id"]
          },
        ]
      }
      rasis_new: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          name_tamil: string | null
          order_index: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          name_tamil?: string | null
          order_index?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          name_tamil?: string | null
          order_index?: number | null
        }
        Relationships: []
      }
      rassis: {
        Row: {
          created_at: string | null
          id: string
          name: string
          tamil_name: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          tamil_name?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          tamil_name?: string | null
        }
        Relationships: []
      }
      religions: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      religions_new: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          admin_note: string | null
          created_at: string
          id: string
          reason: string
          reporter_user_id: string | null
          resolved_at: string | null
          status: Database["public"]["Enums"]["report_status"]
          target_profile_id: string
        }
        Insert: {
          admin_note?: string | null
          created_at?: string
          id?: string
          reason: string
          reporter_user_id?: string | null
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["report_status"]
          target_profile_id: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          id?: string
          reason?: string
          reporter_user_id?: string | null
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["report_status"]
          target_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_reporter_user_id_fkey"
            columns: ["reporter_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_target_profile_id_fkey"
            columns: ["target_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_target_profile_id_fkey"
            columns: ["target_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      role_overrides: {
        Row: {
          action_key: string
          allowed: boolean
          id: string
          scope_json: Json | null
          user_id: string
        }
        Insert: {
          action_key: string
          allowed?: boolean
          id?: string
          scope_json?: Json | null
          user_id: string
        }
        Update: {
          action_key?: string
          allowed?: boolean
          id?: string
          scope_json?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_overrides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      shortlists: {
        Row: {
          created_at: string
          id: string
          profile_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          profile_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          profile_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shortlists_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shortlists_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shortlists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      states: {
        Row: {
          country_id: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          is_union_territory: boolean | null
          iso_code: string | null
          name: string
        }
        Insert: {
          country_id?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_union_territory?: boolean | null
          iso_code?: string | null
          name: string
        }
        Update: {
          country_id?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_union_territory?: boolean | null
          iso_code?: string | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "states_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries_new"
            referencedColumns: ["id"]
          },
        ]
      }
      subcastes: {
        Row: {
          caste_id: string | null
          created_at: string | null
          id: string
          name: string
        }
        Insert: {
          caste_id?: string | null
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          caste_id?: string | null
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "subcastes_caste_id_fkey"
            columns: ["caste_id"]
            isOneToOne: false
            referencedRelation: "hindu_castes"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          country: string | null
          created_at: string
          email: string
          id: string
          is_email_verified: boolean | null
          is_phone_verified: boolean | null
          is_suspended: boolean | null
          kyc_approved: boolean | null
          language: string | null
          phone: string | null
          role: Database["public"]["Enums"]["app_role"]
          timezone: string | null
          updated_at: string
        }
        Insert: {
          country?: string | null
          created_at?: string
          email: string
          id: string
          is_email_verified?: boolean | null
          is_phone_verified?: boolean | null
          is_suspended?: boolean | null
          kyc_approved?: boolean | null
          language?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          timezone?: string | null
          updated_at?: string
        }
        Update: {
          country?: string | null
          created_at?: string
          email?: string
          id?: string
          is_email_verified?: boolean | null
          is_phone_verified?: boolean | null
          is_suspended?: boolean | null
          kyc_approved?: boolean | null
          language?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          timezone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      wallet_txns: {
        Row: {
          amount_minor_units: number
          created_at: string
          direction: Database["public"]["Enums"]["transaction_direction"]
          id: string
          note: string | null
          reference_id: string | null
          source: Database["public"]["Enums"]["transaction_source"]
          wallet_id: string
        }
        Insert: {
          amount_minor_units: number
          created_at?: string
          direction: Database["public"]["Enums"]["transaction_direction"]
          id?: string
          note?: string | null
          reference_id?: string | null
          source: Database["public"]["Enums"]["transaction_source"]
          wallet_id: string
        }
        Update: {
          amount_minor_units?: number
          created_at?: string
          direction?: Database["public"]["Enums"]["transaction_direction"]
          id?: string
          note?: string | null
          reference_id?: string | null
          source?: Database["public"]["Enums"]["transaction_source"]
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_txns_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance_minor_units: number
          currency: string
          id: string
          owner_id: string | null
          owner_type: Database["public"]["Enums"]["wallet_owner_type"]
          updated_at: string
        }
        Insert: {
          balance_minor_units?: number
          currency?: string
          id?: string
          owner_id?: string | null
          owner_type: Database["public"]["Enums"]["wallet_owner_type"]
          updated_at?: string
        }
        Update: {
          balance_minor_units?: number
          currency?: string
          id?: string
          owner_id?: string | null
          owner_type?: Database["public"]["Enums"]["wallet_owner_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallets_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      profiles_safe: {
        Row: {
          about: string | null
          caste: string | null
          city: string | null
          contact_email: string | null
          contact_phone: string | null
          contact_whatsapp: string | null
          country: string | null
          created_at: string | null
          date_of_birth: string | null
          education: string | null
          gender: Database["public"]["Enums"]["gender"] | null
          height_cm: number | null
          horoscope_data: Json | null
          id: string | null
          income_range: string | null
          languages: string[] | null
          managed_by_agent_id: string | null
          marital_status: Database["public"]["Enums"]["marital_status"] | null
          mother_tongue: string | null
          owner_user_id: string | null
          photos: string[] | null
          privacy: Database["public"]["Enums"]["privacy_level"] | null
          profession: string | null
          religion: string | null
          state: string | null
          status: Database["public"]["Enums"]["profile_status"] | null
          updated_at: string | null
          video_url: string | null
        }
        Insert: {
          about?: string | null
          caste?: string | null
          city?: string | null
          contact_email?: never
          contact_phone?: never
          contact_whatsapp?: never
          country?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          education?: string | null
          gender?: Database["public"]["Enums"]["gender"] | null
          height_cm?: number | null
          horoscope_data?: Json | null
          id?: string | null
          income_range?: string | null
          languages?: string[] | null
          managed_by_agent_id?: string | null
          marital_status?: Database["public"]["Enums"]["marital_status"] | null
          mother_tongue?: string | null
          owner_user_id?: string | null
          photos?: string[] | null
          privacy?: Database["public"]["Enums"]["privacy_level"] | null
          profession?: string | null
          religion?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["profile_status"] | null
          updated_at?: string | null
          video_url?: string | null
        }
        Update: {
          about?: string | null
          caste?: string | null
          city?: string | null
          contact_email?: never
          contact_phone?: never
          contact_whatsapp?: never
          country?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          education?: string | null
          gender?: Database["public"]["Enums"]["gender"] | null
          height_cm?: number | null
          horoscope_data?: Json | null
          id?: string | null
          income_range?: string | null
          languages?: string[] | null
          managed_by_agent_id?: string | null
          marital_status?: Database["public"]["Enums"]["marital_status"] | null
          mother_tongue?: string | null
          owner_user_id?: string | null
          photos?: string[] | null
          privacy?: Database["public"]["Enums"]["privacy_level"] | null
          profession?: string | null
          religion?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["profile_status"] | null
          updated_at?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_managed_by_agent_id_fkey"
            columns: ["managed_by_agent_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      can_view_contact: {
        Args: { _profile_id: string; _viewer_id: string }
        Returns: boolean
      }
      generate_profile_id: { Args: { p_native_state: string }; Returns: string }
      generate_user_display_id: {
        Args: { p_district_code: string; p_state_code: string }
        Returns: string
      }
      handle_successful_unlock: {
        Args: {
          p_amount_minor_units: number
          p_buyer_user_id: string
          p_currency: string
          p_order_id: string
          p_payment_id: string
          p_profile_id: string
          p_provider: string
        }
        Returns: undefined
      }
      has_unlocked: {
        Args: { _profile_id: string; _viewer_id: string }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_agent: { Args: { _user_id: string }; Returns: boolean }
      is_owner: { Args: { _user_id: string }; Returns: boolean }
      users_have_mutual_unlock: {
        Args: { _user_a: string; _user_b: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "user" | "agent" | "admin" | "owner"
      children_status: "none" | "have_children"
      drinking_habit: "none" | "social" | "regular"
      food_preference: "vegetarian" | "non_vegetarian" | "eggetarian"
      gender: "male" | "female" | "other"
      interest_status: "pending" | "accepted" | "declined"
      marital_status: "never_married" | "divorced" | "widowed" | "separated"
      message_type: "text" | "image" | "system"
      notification_type:
        | "profile_view"
        | "interest_received"
        | "interest_accepted"
        | "message_received"
        | "new_match"
        | "profile_approved"
        | "photo_approved"
        | "subscription_expiring"
        | "subscription_expired"
      payment_provider: "razorpay" | "stripe" | "paypal" | "dummy"
      payment_status: "pending" | "success" | "failed"
      payout_method: "upi" | "bank"
      payout_status: "pending" | "approved" | "rejected" | "paid"
      privacy_level: "public" | "blurred" | "private"
      profile_status: "draft" | "active" | "paused" | "blocked"
      report_status: "open" | "under_review" | "resolved" | "rejected"
      smoking_habit: "none" | "social" | "regular"
      transaction_direction: "credit" | "debit"
      transaction_source: "contact_unlock" | "manual_adjust" | "payout"
      wallet_owner_type: "agent" | "platform"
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
      app_role: ["user", "agent", "admin", "owner"],
      children_status: ["none", "have_children"],
      drinking_habit: ["none", "social", "regular"],
      food_preference: ["vegetarian", "non_vegetarian", "eggetarian"],
      gender: ["male", "female", "other"],
      interest_status: ["pending", "accepted", "declined"],
      marital_status: ["never_married", "divorced", "widowed", "separated"],
      message_type: ["text", "image", "system"],
      notification_type: [
        "profile_view",
        "interest_received",
        "interest_accepted",
        "message_received",
        "new_match",
        "profile_approved",
        "photo_approved",
        "subscription_expiring",
        "subscription_expired",
      ],
      payment_provider: ["razorpay", "stripe", "paypal", "dummy"],
      payment_status: ["pending", "success", "failed"],
      payout_method: ["upi", "bank"],
      payout_status: ["pending", "approved", "rejected", "paid"],
      privacy_level: ["public", "blurred", "private"],
      profile_status: ["draft", "active", "paused", "blocked"],
      report_status: ["open", "under_review", "resolved", "rejected"],
      smoking_habit: ["none", "social", "regular"],
      transaction_direction: ["credit", "debit"],
      transaction_source: ["contact_unlock", "manual_adjust", "payout"],
      wallet_owner_type: ["agent", "platform"],
    },
  },
} as const
