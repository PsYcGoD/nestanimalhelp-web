// TypeScript types for Supabase database
// Generated based on schema in supabase/migrations/001_initial_schema.sql

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      countries: {
        Row: {
          id: string
          name: string
          iso_code: string
          default_language: string
          phone_code: string | null
          currency: string | null
          timezone: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['countries']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['countries']['Insert']>
      }
      regions: {
        Row: {
          id: string
          country_id: string
          parent_region_id: string | null
          type: 'state' | 'city' | 'district' | 'area'
          name: string
          slug: string
          latitude: number | null
          longitude: number | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['regions']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['regions']['Insert']>
      }
      animal_types: {
        Row: {
          id: string
          name: string
          slug: string
          parent_id: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['animal_types']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['animal_types']['Insert']>
      }
      organisations: {
        Row: {
          id: string
          name: string
          slug: string
          type: 'ngo' | 'shelter' | 'hospital' | 'clinic' | 'ambulance' | 'government' | 'volunteer_group' | 'individual_rescuer' | 'other'
          description: string | null
          registration_number: string | null
          website_url: string | null
          social_links: Json
          logo_url: string | null
          photos: Json
          country_id: string
          region_id: string | null
          address: string | null
          latitude: number | null
          longitude: number | null
          location: unknown // PostGIS geography type
          service_area_text: string | null
          service_radius_km: number | null
          verification_status: 'unverified' | 'source_verified' | 'phone_verified' | 'organisation_claimed' | 'admin_verified' | 'community_confirmed' | 'stale_verification' | 'flagged' | 'suspended'
          last_verified_at: string | null
          trust_score: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['organisations']['Row'], 'id' | 'created_at' | 'updated_at' | 'location'>
        Update: Partial<Database['public']['Tables']['organisations']['Insert']>
      }
      organisation_contacts: {
        Row: {
          id: string
          organisation_id: string
          contact_type: 'phone' | 'whatsapp' | 'email' | 'website' | 'social' | 'upi' | 'bank' | 'payment_link'
          label: string | null
          value: string
          is_public: boolean
          is_emergency: boolean
          is_primary: boolean
          verification_status: string
          last_verified_at: string | null
          verification_method: string | null
          verification_notes: string | null
          failed_report_count: number
          success_report_count: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['organisation_contacts']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['organisation_contacts']['Insert']>
      }
      listing_services: {
        Row: {
          id: string
          organisation_id: string
          service_type: 'emergency_vet' | 'clinic' | 'ambulance' | 'rescue' | 'shelter' | 'foster' | 'adoption' | 'abc_sterilization' | 'vaccination' | 'wildlife_rescue' | 'bird_rescue' | 'cattle_rescue' | 'cruelty_support' | 'legal_support' | 'other'
          description: string | null
          is_24_7: boolean
          accepts_strays: boolean
          is_free: boolean | null
          price_note: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['listing_services']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['listing_services']['Insert']>
      }
      organisation_animal_types: {
        Row: {
          organisation_id: string
          animal_type_id: string
          support_level: 'treats' | 'rescues' | 'advises' | 'not_supported' | 'unknown'
        }
        Insert: Database['public']['Tables']['organisation_animal_types']['Row']
        Update: Partial<Database['public']['Tables']['organisation_animal_types']['Insert']>
      }
      opening_hours: {
        Row: {
          id: string
          organisation_id: string
          day_of_week: number
          open_time: string | null
          close_time: string | null
          is_closed: boolean
          is_24_hours: boolean
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['opening_hours']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['opening_hours']['Insert']>
      }
      listing_reports: {
        Row: {
          id: string
          reporter_user_id: string | null
          organisation_id: string | null
          contact_id: string | null
          issue_type: 'number_not_working' | 'wrong_number' | 'no_response' | 'not_24_7' | 'address_wrong' | 'closed_permanently' | 'does_not_accept_strays' | 'does_not_treat_animal_type' | 'unexpected_payment' | 'fraud_concern' | 'duplicate_listing' | 'other'
          note: string | null
          severity: 'low' | 'medium' | 'high' | 'critical'
          status: 'open' | 'in_review' | 'resolved' | 'rejected'
          created_at: string
          resolved_at: string | null
        }
        Insert: Omit<Database['public']['Tables']['listing_reports']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['listing_reports']['Insert']>
      }
    }
    Functions: {
      search_nearby_organisations: {
        Args: {
          lat: number
          lng: number
          max_distance_km?: number
          animal_type_slug?: string | null
          service_type?: string | null
          open_now?: boolean
          emergency_only?: boolean
          verified_only?: boolean
        }
        Returns: {
          id: string
          name: string
          type: string
          address: string
          latitude: number
          longitude: number
          distance_km: number
          verification_status: string
          trust_score: number
          last_verified_at: string | null
          is_24_7: boolean
          is_emergency: boolean
          services: Json
          contacts: Json
          animal_types: Json
        }[]
      }
    }
  }
}
