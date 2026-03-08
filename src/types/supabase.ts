export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    PostgrestVersion: "12"
    public: {
        Tables: {
            inventory: {
                Row: {
                    id: string
                    is_equipped: boolean | null
                    item_name: string
                    item_type: string
                    power_bonus: number | null
                    user_id: string
                }
                Insert: {
                    id?: string
                    is_equipped?: boolean | null
                    item_name: string
                    item_type: string
                    power_bonus?: number | null
                    user_id: string
                }
                Update: {
                    id?: string
                    is_equipped?: boolean | null
                    item_name?: string
                    item_type?: string
                    power_bonus?: number | null
                    user_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "inventory_user_id_fkey"
                        columns: ["user_id"]
                        referencedRelation: "profiles"
                        referencedColumns: ["id"]
                    }
                ]
            }
            profiles: {
                Row: {
                    avatar_url: string | null
                    current_xp: number | null
                    gold: number | null
                    hp: number | null
                    id: string
                    level: number | null
                    max_hp: number | null
                    next_level_xp: number | null
                    updated_at: string | null
                    username: string | null
                    email: string | null
                    secret_cipher: string | null
                    onboarding_complete: boolean | null
                }
                Insert: {
                    avatar_url?: string | null
                    current_xp?: number | null
                    gold?: number | null
                    hp?: number | null
                    id: string
                    level?: number | null
                    max_hp?: number | null
                    next_level_xp?: number | null
                    updated_at?: string | null
                    username?: string | null
                    email?: string | null
                    secret_cipher?: string | null
                    onboarding_complete?: boolean | null
                }
                Update: {
                    avatar_url?: string | null
                    current_xp?: number | null
                    gold?: number | null
                    hp?: number | null
                    id?: string
                    level?: number | null
                    max_hp?: number | null
                    next_level_xp?: number | null
                    updated_at?: string | null
                    username?: string | null
                    email?: string | null
                    secret_cipher?: string | null
                    onboarding_complete?: boolean | null
                }
                Relationships: [
                    {
                        foreignKeyName: "profiles_id_fkey"
                        columns: ["id"]
                        referencedRelation: "users"
                        referencedColumns: ["id"]
                    }
                ]
            }
            tasks: {
                Row: {
                    created_at: string | null
                    difficulty: string | null
                    due_date: string | null
                    id: string
                    is_completed: boolean | null
                    is_urgent: boolean | null
                    monster_type: string | null
                    title: string
                    user_id: string
                }
                Insert: {
                    created_at?: string | null
                    difficulty?: string | null
                    due_date?: string | null
                    id?: string
                    is_completed?: boolean | null
                    is_urgent?: boolean | null
                    monster_type?: string | null
                    title: string
                    user_id: string
                }
                Update: {
                    created_at?: string | null
                    difficulty?: string | null
                    due_date?: string | null
                    id?: string
                    is_completed?: boolean | null
                    is_urgent?: boolean | null
                    monster_type?: string | null
                    title?: string
                    user_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "tasks_user_id_fkey"
                        columns: ["user_id"]
                        referencedRelation: "profiles"
                        referencedColumns: ["id"]
                    }
                ]
            }
            routine_templates: {
                Row: {
                    id: string
                    created_at: string
                    title: string
                    start_time: string
                    end_time: string
                    user_id: string
                    xp_reward: number
                    gold_reward: number
                    days_active: string[]
                }
                Insert: {
                    id?: string
                    created_at?: string
                    title: string
                    start_time: string
                    end_time: string
                    user_id: string
                    xp_reward: number
                    gold_reward: number
                    days_active: string[]
                }
                Update: {
                    id?: string
                    created_at?: string
                    title?: string
                    start_time?: string
                    end_time?: string
                    user_id?: string
                    xp_reward?: number
                    gold_reward?: number
                    days_active?: string[]
                }
            }
            routine_instances: {
                Row: {
                    id: string
                    created_at: string
                    user_id: string
                    template_id: string | null
                    instance_date: string
                    title: string | null
                    custom_start_time: string | null
                    custom_end_time: string | null
                    is_skipped: boolean
                    is_completed: boolean
                    is_hidden_today: boolean
                    completed_at: string | null
                }
                Insert: {
                    id?: string
                    created_at?: string
                    user_id: string
                    template_id?: string | null
                    instance_date: string
                    title?: string | null
                    custom_start_time?: string | null
                    custom_end_time?: string | null
                    is_skipped?: boolean
                    is_completed?: boolean
                    is_hidden_today?: boolean
                    completed_at?: string | null
                }
                Update: {
                    id?: string
                    created_at?: string
                    user_id?: string
                    template_id?: string | null
                    instance_date?: string
                    title?: string | null
                    custom_start_time?: string | null
                    custom_end_time?: string | null
                    is_skipped?: boolean
                    is_completed?: boolean
                    is_hidden_today?: boolean
                    completed_at?: string | null
                }
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            [_ in never]: never
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}
