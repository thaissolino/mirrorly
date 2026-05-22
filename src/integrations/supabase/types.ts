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
      company_leads: {
        Row: {
          collaborators_range: string
          company_name: string
          corporate_email: string
          created_at: string
          full_name: string
          id: string
          phone_whatsapp: string
        }
        Insert: {
          collaborators_range: string
          company_name: string
          corporate_email: string
          created_at?: string
          full_name: string
          id?: string
          phone_whatsapp: string
        }
        Update: {
          collaborators_range?: string
          company_name?: string
          corporate_email?: string
          created_at?: string
          full_name?: string
          id?: string
          phone_whatsapp?: string
        }
        Relationships: []
      }
      contexto_usuario: {
        Row: {
          mentor_ativo: string
          ultima_pergunta: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          mentor_ativo: string
          ultima_pergunta?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          mentor_ativo?: string
          ultima_pergunta?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contexto_usuario_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contexto_usuario_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_public"
            referencedColumns: ["id"]
          },
        ]
      }
      founder_state: {
        Row: {
          activated_at: string
          user_id: string
        }
        Insert: {
          activated_at?: string
          user_id: string
        }
        Update: {
          activated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      insights: {
        Row: {
          created_at: string | null
          id: string
          mentor: string | null
          texto: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          mentor?: string | null
          texto?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          mentor?: string | null
          texto?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insights_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insights_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_public"
            referencedColumns: ["id"]
          },
        ]
      }
      premium_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          nome: string
          origem: string | null
          telefone: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          nome: string
          origem?: string | null
          telefone: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string
          origem?: string | null
          telefone?: string
        }
        Relationships: []
      }
      progresso: {
        Row: {
          nivel_consciencia: number | null
          total_respostas: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          nivel_consciencia?: number | null
          total_respostas?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          nivel_consciencia?: number | null
          total_respostas?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "progresso_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "progresso_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users_public"
            referencedColumns: ["id"]
          },
        ]
      }
      respostas: {
        Row: {
          created_at: string | null
          fase: number | null
          id: string
          mentor: string | null
          pergunta: string | null
          resposta: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          fase?: number | null
          id?: string
          mentor?: string | null
          pergunta?: string | null
          resposta?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          fase?: number | null
          id?: string
          mentor?: string | null
          pergunta?: string | null
          resposta?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "respostas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "respostas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_public"
            referencedColumns: ["id"]
          },
        ]
      }
      user_mentor_rankings: {
        Row: {
          estagio: string | null
          id: string
          last_activity_at: string | null
          mentor_label: string
          nivel_consciencia: number
          updated_at: string
          user_id: string
          verdades_encaradas: number
        }
        Insert: {
          estagio?: string | null
          id?: string
          last_activity_at?: string | null
          mentor_label: string
          nivel_consciencia?: number
          updated_at?: string
          user_id: string
          verdades_encaradas?: number
        }
        Update: {
          estagio?: string | null
          id?: string
          last_activity_at?: string | null
          mentor_label?: string
          nivel_consciencia?: number
          updated_at?: string
          user_id?: string
          verdades_encaradas?: number
        }
        Relationships: []
      }
      user_profile_evolution: {
        Row: {
          behavioral_trends: Json | null
          created_at: string
          dominant_profile: string | null
          emerging_profile: string | null
          id: string
          profile_scores: Json | null
          secondary_profile: string | null
          trigger_reason: string
          user_id: string
        }
        Insert: {
          behavioral_trends?: Json | null
          created_at?: string
          dominant_profile?: string | null
          emerging_profile?: string | null
          id?: string
          profile_scores?: Json | null
          secondary_profile?: string | null
          trigger_reason?: string
          user_id: string
        }
        Update: {
          behavioral_trends?: Json | null
          created_at?: string
          dominant_profile?: string | null
          emerging_profile?: string | null
          id?: string
          profile_scores?: Json | null
          secondary_profile?: string | null
          trigger_reason?: string
          user_id?: string
        }
        Relationships: []
      }
      user_ranking_prefs: {
        Row: {
          anonymous_handle: string | null
          display_mode: string
          public_handle: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          anonymous_handle?: string | null
          display_mode?: string
          public_handle?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          anonymous_handle?: string | null
          display_mode?: string
          public_handle?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          afinidades: string[] | null
          behavioral_trends: Json | null
          created_at: string | null
          daily_messages_limit: number | null
          daily_messages_used: number
          email: string | null
          emerging_profile: string | null
          foto_url: string | null
          id: string
          insight_at: string | null
          insight_scores: Json | null
          last_message_date: string | null
          mentor: string | null
          mentores_recomendados: string[] | null
          nome: string | null
          onboarding_completo: boolean | null
          perfil: string | null
          perfil_secundario: string | null
          plan: string
          recalibrated_at: string | null
          updated_at: string | null
        }
        Insert: {
          afinidades?: string[] | null
          behavioral_trends?: Json | null
          created_at?: string | null
          daily_messages_limit?: number | null
          daily_messages_used?: number
          email?: string | null
          emerging_profile?: string | null
          foto_url?: string | null
          id: string
          insight_at?: string | null
          insight_scores?: Json | null
          last_message_date?: string | null
          mentor?: string | null
          mentores_recomendados?: string[] | null
          nome?: string | null
          onboarding_completo?: boolean | null
          perfil?: string | null
          perfil_secundario?: string | null
          plan?: string
          recalibrated_at?: string | null
          updated_at?: string | null
        }
        Update: {
          afinidades?: string[] | null
          behavioral_trends?: Json | null
          created_at?: string | null
          daily_messages_limit?: number | null
          daily_messages_used?: number
          email?: string | null
          emerging_profile?: string | null
          foto_url?: string | null
          id?: string
          insight_at?: string | null
          insight_scores?: Json | null
          last_message_date?: string | null
          mentor?: string | null
          mentores_recomendados?: string[] | null
          nome?: string | null
          onboarding_completo?: boolean | null
          perfil?: string | null
          perfil_secundario?: string | null
          plan?: string
          recalibrated_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      public_rankings: {
        Row: {
          display_avatar: string | null
          display_mode: string | null
          display_name: string | null
          estagio: string | null
          last_activity_at: string | null
          mentor_label: string | null
          nivel_consciencia: number | null
          updated_at: string | null
          user_id: string | null
          verdades_encaradas: number | null
        }
        Relationships: []
      }
      users_public: {
        Row: {
          foto_url: string | null
          id: string | null
          nome: string | null
        }
        Insert: {
          foto_url?: string | null
          id?: string | null
          nome?: string | null
        }
        Update: {
          foto_url?: string | null
          id?: string | null
          nome?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      compute_consciousness_level: {
        Args: { total_answers: number }
        Returns: number
      }
      compute_effective_truth_count: {
        Args: { p_user_id: string }
        Returns: number
      }
      consciousness_stage_label: { Args: { nivel: number }; Returns: string }
      ensure_perfil_secundario: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      get_daily_usage: {
        Args: { p_user_id: string }
        Returns: {
          messages_count: number
          plan: string
          usage_date: string
        }[]
      }
      increment_daily_usage: {
        Args: { p_plan?: string; p_user_id: string }
        Returns: {
          messages_count: number
          plan: string
          usage_date: string
        }[]
      }
      is_valid_mirrorly_profile: {
        Args: { p_profile: string }
        Returns: boolean
      }
      recalc_user_mentor_rankings: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      recalc_user_progresso: { Args: { p_user_id: string }; Returns: undefined }
      recalibrate_user_profile: {
        Args: { p_trigger_reason?: string; p_user_id: string }
        Returns: undefined
      }
      recompute_mirrorly_insight_for_user: {
        Args: { p_user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
