// Tipos gerados do banco REAL (wgqndgogxmkfnfifmxdh) — cópia de docs/source/REAL_DATABASE_TYPES_2026-12-01.ts.
// Não editar à mão: regenerar a partir do banco real quando o schema mudar.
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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      budget_alert_events: {
        Row: {
          budget_id: string
          id: string
          notification_id: string | null
          period_end: string
          period_start: string
          threshold_id: string
          triggered_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          budget_id: string
          id?: string
          notification_id?: string | null
          period_end: string
          period_start: string
          threshold_id: string
          triggered_at?: string
          user_id: string
        }
        Update: {
          budget_id?: string
          id?: string
          notification_id?: string | null
          period_end?: string
          period_start?: string
          threshold_id?: string
          triggered_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_alert_events_budget_user_fk"
            columns: ["budget_id", "user_id"]
            isOneToOne: false
            referencedRelation: "budgets"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "budget_alert_events_threshold_fk"
            columns: ["threshold_id", "budget_id", "user_id"]
            isOneToOne: false
            referencedRelation: "budget_alert_thresholds"
            referencedColumns: ["id", "budget_id", "user_id"]
          },
        ]
      }
      budget_alert_thresholds: {
        Row: {
          budget_id: string
          created_at: string
          id: string
          is_active: boolean
          percentage: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          budget_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          percentage: number
          user_id: string
        }
        Update: {
          budget_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          percentage?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_alert_thresholds_budget_user_fk"
            columns: ["budget_id", "user_id"]
            isOneToOne: false
            referencedRelation: "budgets"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      budgets: {
        Row: {
          amount_limit: number
          category_id: string | null
          created_at: string
          currency: string
          ends_on: string | null
          id: string
          is_active: boolean
          name: string
          period_type: string
          starts_on: string
          updated_at: string
          user_id: string
          week_starts_on: number
        }
        ComputedFields: never
        Insert: {
          amount_limit: number
          category_id?: string | null
          created_at?: string
          currency?: string
          ends_on?: string | null
          id?: string
          is_active?: boolean
          name: string
          period_type: string
          starts_on: string
          updated_at?: string
          user_id: string
          week_starts_on?: number
        }
        Update: {
          amount_limit?: number
          category_id?: string | null
          created_at?: string
          currency?: string
          ends_on?: string | null
          id?: string
          is_active?: boolean
          name?: string
          period_type?: string
          starts_on?: string
          updated_at?: string
          user_id?: string
          week_starts_on?: number
        }
        Relationships: [
          {
            foreignKeyName: "budgets_category_fk"
            columns: ["category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          category_id: string | null
          color: string | null
          created_at: string
          deleted_at: string | null
          description: string | null
          end_date_exclusive: string | null
          ends_at: string | null
          id: string
          is_all_day: boolean
          location: string | null
          start_date: string | null
          starts_at: string | null
          timezone: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          color?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          end_date_exclusive?: string | null
          ends_at?: string | null
          id?: string
          is_all_day?: boolean
          location?: string | null
          start_date?: string | null
          starts_at?: string | null
          timezone?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category_id?: string | null
          color?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          end_date_exclusive?: string | null
          ends_at?: string | null
          id?: string
          is_all_day?: boolean
          location?: string | null
          start_date?: string | null
          starts_at?: string | null
          timezone?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_category_fk"
            columns: ["category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "planner_categories"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      credit_card_installments: {
        Row: {
          amount: number
          card_id: string
          created_at: string
          due_on: string
          id: string
          installment_count: number
          installment_number: number
          invoice_id: string | null
          purchase_transaction_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          card_id: string
          created_at?: string
          due_on: string
          id?: string
          installment_count: number
          installment_number: number
          invoice_id?: string | null
          purchase_transaction_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          card_id?: string
          created_at?: string
          due_on?: string
          id?: string
          installment_count?: number
          installment_number?: number
          invoice_id?: string | null
          purchase_transaction_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_card_installments_invoice_fk"
            columns: ["invoice_id", "user_id", "card_id"]
            isOneToOne: false
            referencedRelation: "credit_card_invoices"
            referencedColumns: ["id", "user_id", "card_id"]
          },
          {
            foreignKeyName: "credit_card_installments_purchase_fk"
            columns: ["purchase_transaction_id", "user_id", "card_id"]
            isOneToOne: false
            referencedRelation: "financial_transactions"
            referencedColumns: ["id", "user_id", "credit_card_id"]
          },
        ]
      }
      credit_card_invoice_payments: {
        Row: {
          amount: number
          card_id: string
          created_at: string
          id: string
          invoice_id: string
          paid_on: string
          transaction_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          card_id: string
          created_at?: string
          id?: string
          invoice_id: string
          paid_on: string
          transaction_id: string
          user_id: string
        }
        Update: {
          amount?: number
          card_id?: string
          created_at?: string
          id?: string
          invoice_id?: string
          paid_on?: string
          transaction_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_card_invoice_payments_invoice_fk"
            columns: ["invoice_id", "user_id", "card_id"]
            isOneToOne: false
            referencedRelation: "credit_card_invoices"
            referencedColumns: ["id", "user_id", "card_id"]
          },
          {
            foreignKeyName: "credit_card_invoice_payments_transaction_fk"
            columns: ["transaction_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_transactions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      credit_card_invoices: {
        Row: {
          card_id: string
          closing_date: string
          created_at: string
          cycle_end: string
          cycle_start: string
          due_on: string
          id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          closing_date: string
          created_at?: string
          cycle_end: string
          cycle_start: string
          due_on: string
          id?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          card_id?: string
          closing_date?: string
          created_at?: string
          cycle_end?: string
          cycle_start?: string
          due_on?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_card_invoices_card_user_fk"
            columns: ["card_id", "user_id"]
            isOneToOne: false
            referencedRelation: "credit_cards"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      credit_cards: {
        Row: {
          archived_at: string | null
          closing_day: number
          created_at: string
          credit_limit: number | null
          currency: string
          due_day: number
          id: string
          issuer: string | null
          last_four_digits: string | null
          name: string
          payment_account_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          closing_day: number
          created_at?: string
          credit_limit?: number | null
          currency?: string
          due_day: number
          id?: string
          issuer?: string | null
          last_four_digits?: string | null
          name: string
          payment_account_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          closing_day?: number
          created_at?: string
          credit_limit?: number | null
          currency?: string
          due_day?: number
          id?: string
          issuer?: string | null
          last_four_digits?: string | null
          name?: string
          payment_account_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_cards_payment_account_fk"
            columns: ["payment_account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      dashboard_widget_preferences: {
        Row: {
          created_at: string
          id: string
          is_visible: boolean
          layout_settings: NonNullable<Json>
          position: number
          updated_at: string
          user_id: string
          widget_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_visible?: boolean
          layout_settings?: NonNullable<Json>
          position?: number
          updated_at?: string
          user_id: string
          widget_key: string
        }
        Update: {
          created_at?: string
          id?: string
          is_visible?: boolean
          layout_settings?: NonNullable<Json>
          position?: number
          updated_at?: string
          user_id?: string
          widget_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "dashboard_widget_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      entitlements: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          purchase_item_id: string | null
          resource_type: string
          revocation_reason: string | null
          revoked_at: string | null
          starts_at: string
          status: string
          subscription_id: string | null
          theme_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          purchase_item_id?: string | null
          resource_type: string
          revocation_reason?: string | null
          revoked_at?: string | null
          starts_at?: string
          status?: string
          subscription_id?: string | null
          theme_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          purchase_item_id?: string | null
          resource_type?: string
          revocation_reason?: string | null
          revoked_at?: string | null
          starts_at?: string
          status?: string
          subscription_id?: string | null
          theme_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entitlements_purchase_item_id_fkey"
            columns: ["purchase_item_id"]
            isOneToOne: false
            referencedRelation: "purchase_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entitlements_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entitlements_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "theme_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      event_exceptions: {
        Row: {
          created_at: string
          event_id: string
          exception_type: string
          id: string
          occurrence_key: string
          override_data: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          exception_type: string
          id?: string
          occurrence_key: string
          override_data?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          exception_type?: string
          id?: string
          occurrence_key?: string
          override_data?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_exceptions_event_user_fk"
            columns: ["event_id", "user_id"]
            isOneToOne: false
            referencedRelation: "event_recurrence_rules"
            referencedColumns: ["event_id", "user_id"]
          },
        ]
      }
      event_recurrence_rules: {
        Row: {
          created_at: string
          ends_on: string | null
          event_id: string
          frequency: string
          id: string
          interval_value: number
          is_active: boolean
          max_occurrences: number | null
          rule_config: NonNullable<Json>
          starts_on: string
          updated_at: string
          user_id: string
          weekdays: number[] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_on?: string | null
          event_id: string
          frequency: string
          id?: string
          interval_value?: number
          is_active?: boolean
          max_occurrences?: number | null
          rule_config?: NonNullable<Json>
          starts_on: string
          updated_at?: string
          user_id: string
          weekdays?: number[] | null
        }
        Update: {
          created_at?: string
          ends_on?: string | null
          event_id?: string
          frequency?: string
          id?: string
          interval_value?: number
          is_active?: boolean
          max_occurrences?: number | null
          rule_config?: NonNullable<Json>
          starts_on?: string
          updated_at?: string
          user_id?: string
          weekdays?: number[] | null
        }
        Relationships: [
          {
            foreignKeyName: "event_recurrence_rules_event_fk"
            columns: ["event_id", "user_id"]
            isOneToOne: true
            referencedRelation: "calendar_events"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      event_reminders: {
        Row: {
          channel: string
          created_at: string
          custom_send_at: string | null
          event_id: string
          id: string
          is_active: boolean
          occurrence_key: string | null
          offset_minutes: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          custom_send_at?: string | null
          event_id: string
          id?: string
          is_active?: boolean
          occurrence_key?: string | null
          offset_minutes?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          custom_send_at?: string | null
          event_id?: string
          id?: string
          is_active?: boolean
          occurrence_key?: string | null
          offset_minutes?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_reminders_event_user_fk"
            columns: ["event_id", "user_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      financial_accounts: {
        Row: {
          account_type: string
          archived_at: string | null
          color: string | null
          created_at: string
          currency: string
          id: string
          institution_name: string | null
          name: string
          notes: string | null
          opening_balance: number
          opening_balance_date: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_type: string
          archived_at?: string | null
          color?: string | null
          created_at?: string
          currency?: string
          id?: string
          institution_name?: string | null
          name: string
          notes?: string | null
          opening_balance?: number
          opening_balance_date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_type?: string
          archived_at?: string | null
          color?: string | null
          created_at?: string
          currency?: string
          id?: string
          institution_name?: string | null
          name?: string
          notes?: string | null
          opening_balance?: number
          opening_balance_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      financial_categories: {
        Row: {
          archived_at: string | null
          category_type: string
          color: string | null
          created_at: string
          icon: string | null
          id: string
          is_system: boolean
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          category_type: string
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_system?: boolean
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          category_type?: string
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_system?: boolean
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      financial_entries: {
        Row: {
          account_id: string
          created_at: string
          effective_date: string
          entry_role: string
          id: string
          signed_amount: number
          transaction_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          effective_date: string
          entry_role?: string
          id?: string
          signed_amount: number
          transaction_id: string
          user_id: string
        }
        Update: {
          account_id?: string
          created_at?: string
          effective_date?: string
          entry_role?: string
          id?: string
          signed_amount?: number
          transaction_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_entries_account_user_fk"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "financial_entries_transaction_user_fk"
            columns: ["transaction_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_transactions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      financial_goal_transaction_links: {
        Row: {
          account_id: string
          contribution_amount: number
          created_at: string
          goal_id: string
          id: string
          transaction_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          contribution_amount: number
          created_at?: string
          goal_id: string
          id?: string
          transaction_id: string
          user_id: string
        }
        Update: {
          account_id?: string
          contribution_amount?: number
          created_at?: string
          goal_id?: string
          id?: string
          transaction_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_goal_transaction_links_account_fk"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "financial_goal_transaction_links_goal_fk"
            columns: ["goal_id", "user_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "financial_goal_transaction_links_transaction_fk"
            columns: ["transaction_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_transactions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      financial_recurring_occurrences: {
        Row: {
          account_id: string
          amount: number
          category_id: string
          created_at: string
          currency: string
          description: string
          id: string
          occurrence_key: string
          recurring_rule_id: string
          scheduled_on: string
          status: string
          transaction_id: string | null
          transaction_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          category_id: string
          created_at?: string
          currency: string
          description: string
          id?: string
          occurrence_key: string
          recurring_rule_id: string
          scheduled_on: string
          status?: string
          transaction_id?: string | null
          transaction_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          category_id?: string
          created_at?: string
          currency?: string
          description?: string
          id?: string
          occurrence_key?: string
          recurring_rule_id?: string
          scheduled_on?: string
          status?: string
          transaction_id?: string | null
          transaction_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_recurring_occurrences_account_fk"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "financial_recurring_occurrences_category_fk"
            columns: ["category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "financial_recurring_occurrences_rule_fk"
            columns: ["recurring_rule_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_recurring_rules"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "financial_recurring_occurrences_transaction_fk"
            columns: ["transaction_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_transactions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      financial_recurring_rules: {
        Row: {
          account_id: string
          amount: number
          category_id: string
          created_at: string
          currency: string
          description: string
          ends_on: string | null
          frequency: string
          id: string
          interval_value: number
          is_active: boolean
          next_occurrence_on: string | null
          rule_config: NonNullable<Json>
          starts_on: string
          transaction_type: string
          updated_at: string
          user_id: string
          weekdays: number[] | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          category_id: string
          created_at?: string
          currency?: string
          description: string
          ends_on?: string | null
          frequency: string
          id?: string
          interval_value?: number
          is_active?: boolean
          next_occurrence_on?: string | null
          rule_config?: NonNullable<Json>
          starts_on: string
          transaction_type: string
          updated_at?: string
          user_id: string
          weekdays?: number[] | null
        }
        Update: {
          account_id?: string
          amount?: number
          category_id?: string
          created_at?: string
          currency?: string
          description?: string
          ends_on?: string | null
          frequency?: string
          id?: string
          interval_value?: number
          is_active?: boolean
          next_occurrence_on?: string | null
          rule_config?: NonNullable<Json>
          starts_on?: string
          transaction_type?: string
          updated_at?: string
          user_id?: string
          weekdays?: number[] | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_recurring_rules_account_fk"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "financial_recurring_rules_category_fk"
            columns: ["category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      financial_transactions: {
        Row: {
          account_id: string | null
          amount: number
          category_id: string | null
          client_operation_id: string
          created_at: string
          credit_card_id: string | null
          currency: string
          deleted_at: string | null
          description: string
          id: string
          installment_count: number
          notes: string | null
          related_transaction_id: string | null
          status: string
          transaction_date: string
          transaction_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          category_id?: string | null
          client_operation_id: string
          created_at?: string
          credit_card_id?: string | null
          currency?: string
          deleted_at?: string | null
          description: string
          id?: string
          installment_count?: number
          notes?: string | null
          related_transaction_id?: string | null
          status?: string
          transaction_date: string
          transaction_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          category_id?: string | null
          client_operation_id?: string
          created_at?: string
          credit_card_id?: string | null
          currency?: string
          deleted_at?: string | null
          description?: string
          id?: string
          installment_count?: number
          notes?: string | null
          related_transaction_id?: string | null
          status?: string
          transaction_date?: string
          transaction_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_transactions_account_fk"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "financial_transactions_category_fk"
            columns: ["category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "financial_transactions_credit_card_fk"
            columns: ["credit_card_id", "user_id"]
            isOneToOne: false
            referencedRelation: "credit_cards"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "financial_transactions_related_fk"
            columns: ["related_transaction_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_transactions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      goal_financial_sources: {
        Row: {
          account_id: string
          contribution_method: string
          created_at: string
          goal_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          contribution_method?: string
          created_at?: string
          goal_id: string
          id?: string
          user_id: string
        }
        Update: {
          account_id?: string
          contribution_method?: string
          created_at?: string
          goal_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_financial_sources_account_fk"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "goal_financial_sources_goal_fk"
            columns: ["goal_id", "user_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      goal_habit_links: {
        Row: {
          contribution_value: number
          created_at: string
          goal_id: string
          habit_id: string
          id: string
          is_active: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contribution_value: number
          created_at?: string
          goal_id: string
          habit_id: string
          id?: string
          is_active?: boolean
          user_id: string
        }
        Update: {
          contribution_value?: number
          created_at?: string
          goal_id?: string
          habit_id?: string
          id?: string
          is_active?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_habit_links_goal_user_fk"
            columns: ["goal_id", "user_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "goal_habit_links_habit_user_fk"
            columns: ["habit_id", "user_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      goal_milestones: {
        Row: {
          completed_at: string | null
          created_at: string
          description: string | null
          due_date: string | null
          goal_id: string
          id: string
          position: number
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          goal_id: string
          id?: string
          position?: number
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          goal_id?: string
          id?: string
          position?: number
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_milestones_goal_user_fk"
            columns: ["goal_id", "user_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      goal_progress_entries: {
        Row: {
          amount: number
          client_operation_id: string
          created_at: string
          direction: string
          goal_id: string
          id: string
          note: string | null
          occurred_at: string
          source_habit_checkin_id: string | null
          source_task_id: string | null
          source_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          client_operation_id: string
          created_at?: string
          direction?: string
          goal_id: string
          id?: string
          note?: string | null
          occurred_at?: string
          source_habit_checkin_id?: string | null
          source_task_id?: string | null
          source_type?: string
          user_id: string
        }
        Update: {
          amount?: number
          client_operation_id?: string
          created_at?: string
          direction?: string
          goal_id?: string
          id?: string
          note?: string | null
          occurred_at?: string
          source_habit_checkin_id?: string | null
          source_task_id?: string | null
          source_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_progress_entries_checkin_user_fk"
            columns: ["source_habit_checkin_id", "user_id"]
            isOneToOne: false
            referencedRelation: "habit_checkins"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "goal_progress_entries_goal_user_fk"
            columns: ["goal_id", "user_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "goal_progress_entries_task_user_fk"
            columns: ["source_task_id", "user_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      goal_reminders: {
        Row: {
          channel: string
          created_at: string
          goal_id: string
          id: string
          is_active: boolean
          remind_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          goal_id: string
          id?: string
          is_active?: boolean
          remind_at: string
          updated_at?: string
          user_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          goal_id?: string
          id?: string
          is_active?: boolean
          remind_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_reminders_goal_user_fk"
            columns: ["goal_id", "user_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      goal_task_links: {
        Row: {
          contribution_type: string
          created_at: string
          goal_id: string
          id: string
          is_active: boolean
          milestone_id: string | null
          numeric_contribution: number | null
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contribution_type: string
          created_at?: string
          goal_id: string
          id?: string
          is_active?: boolean
          milestone_id?: string | null
          numeric_contribution?: number | null
          task_id: string
          user_id: string
        }
        Update: {
          contribution_type?: string
          created_at?: string
          goal_id?: string
          id?: string
          is_active?: boolean
          milestone_id?: string | null
          numeric_contribution?: number | null
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_task_links_goal_user_fk"
            columns: ["goal_id", "user_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "goal_task_links_milestone_fk"
            columns: ["milestone_id", "goal_id", "user_id"]
            isOneToOne: false
            referencedRelation: "goal_milestones"
            referencedColumns: ["id", "goal_id", "user_id"]
          },
          {
            foreignKeyName: "goal_task_links_task_user_fk"
            columns: ["task_id", "user_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      goals: {
        Row: {
          category_id: string | null
          completed_at: string | null
          cover_storage_path: string | null
          created_at: string
          deleted_at: string | null
          description: string | null
          due_date: string | null
          goal_type: string
          id: string
          starts_on: string
          status: string
          target_value: number | null
          title: string
          unit: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          completed_at?: string | null
          cover_storage_path?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          due_date?: string | null
          goal_type: string
          id?: string
          starts_on?: string
          status?: string
          target_value?: number | null
          title: string
          unit?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category_id?: string | null
          completed_at?: string | null
          cover_storage_path?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          due_date?: string | null
          goal_type?: string
          id?: string
          starts_on?: string
          status?: string
          target_value?: number | null
          title?: string
          unit?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_category_fk"
            columns: ["category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "planner_categories"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      habit_checkins: {
        Row: {
          client_operation_id: string
          created_at: string
          habit_id: string
          id: string
          note: string | null
          performed_at: string
          performed_on: string
          quantity: number | null
          quantity_unit: string | null
          schedule_version_id: string
          timezone: string
          user_id: string
          void_reason: string | null
          voided_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_operation_id: string
          created_at?: string
          habit_id: string
          id?: string
          note?: string | null
          performed_at?: string
          performed_on: string
          quantity?: number | null
          quantity_unit?: string | null
          schedule_version_id: string
          timezone?: string
          user_id: string
          void_reason?: string | null
          voided_at?: string | null
        }
        Update: {
          client_operation_id?: string
          created_at?: string
          habit_id?: string
          id?: string
          note?: string | null
          performed_at?: string
          performed_on?: string
          quantity?: number | null
          quantity_unit?: string | null
          schedule_version_id?: string
          timezone?: string
          user_id?: string
          void_reason?: string | null
          voided_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "habit_checkins_habit_user_fk"
            columns: ["habit_id", "user_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "habit_checkins_schedule_fk"
            columns: ["schedule_version_id", "habit_id", "user_id"]
            isOneToOne: false
            referencedRelation: "habit_schedule_versions"
            referencedColumns: ["id", "habit_id", "user_id"]
          },
        ]
      }
      habit_pauses: {
        Row: {
          created_at: string
          ends_on: string | null
          habit_id: string
          id: string
          reason: string | null
          starts_on: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_on?: string | null
          habit_id: string
          id?: string
          reason?: string | null
          starts_on: string
          user_id: string
        }
        Update: {
          created_at?: string
          ends_on?: string | null
          habit_id?: string
          id?: string
          reason?: string | null
          starts_on?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_pauses_habit_user_fk"
            columns: ["habit_id", "user_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      habit_reminders: {
        Row: {
          channel: string
          created_at: string
          habit_id: string
          id: string
          is_active: boolean
          reminder_time: string
          timezone: string
          updated_at: string
          user_id: string
          weekdays: number[] | null
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          habit_id: string
          id?: string
          is_active?: boolean
          reminder_time: string
          timezone?: string
          updated_at?: string
          user_id: string
          weekdays?: number[] | null
        }
        Update: {
          channel?: string
          created_at?: string
          habit_id?: string
          id?: string
          is_active?: boolean
          reminder_time?: string
          timezone?: string
          updated_at?: string
          user_id?: string
          weekdays?: number[] | null
        }
        Relationships: [
          {
            foreignKeyName: "habit_reminders_habit_user_fk"
            columns: ["habit_id", "user_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      habit_schedule_versions: {
        Row: {
          created_at: string
          effective_from: string
          effective_until: string | null
          frequency_type: string
          habit_id: string
          id: string
          interval_value: number
          quantity_target: number | null
          quantity_unit: string | null
          schedule_config: NonNullable<Json>
          target_count: number | null
          timezone: string
          user_id: string
          weekdays: number[] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          effective_from: string
          effective_until?: string | null
          frequency_type: string
          habit_id: string
          id?: string
          interval_value?: number
          quantity_target?: number | null
          quantity_unit?: string | null
          schedule_config?: NonNullable<Json>
          target_count?: number | null
          timezone?: string
          user_id: string
          weekdays?: number[] | null
        }
        Update: {
          created_at?: string
          effective_from?: string
          effective_until?: string | null
          frequency_type?: string
          habit_id?: string
          id?: string
          interval_value?: number
          quantity_target?: number | null
          quantity_unit?: string | null
          schedule_config?: NonNullable<Json>
          target_count?: number | null
          timezone?: string
          user_id?: string
          weekdays?: number[] | null
        }
        Relationships: [
          {
            foreignKeyName: "habit_schedule_versions_habit_user_fk"
            columns: ["habit_id", "user_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      habits: {
        Row: {
          category_id: string | null
          created_at: string
          deleted_at: string | null
          description: string | null
          id: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habits_category_fk"
            columns: ["category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "planner_categories"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      note_event_links: {
        Row: {
          created_at: string
          event_id: string
          note_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          note_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          note_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_event_links_event_user_fk"
            columns: ["event_id", "user_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "note_event_links_note_user_fk"
            columns: ["note_id", "user_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      note_folders: {
        Row: {
          created_at: string
          id: string
          name: string
          parent_id: string | null
          position: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          parent_id?: string | null
          position?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          parent_id?: string | null
          position?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_folders_parent_user_fk"
            columns: ["parent_id", "user_id"]
            isOneToOne: false
            referencedRelation: "note_folders"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      note_goal_links: {
        Row: {
          created_at: string
          goal_id: string
          note_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          goal_id: string
          note_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          goal_id?: string
          note_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_goal_links_goal_user_fk"
            columns: ["goal_id", "user_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "note_goal_links_note_user_fk"
            columns: ["note_id", "user_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      note_reminders: {
        Row: {
          channel: string
          created_at: string
          id: string
          is_active: boolean
          note_id: string
          remind_at: string
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          id?: string
          is_active?: boolean
          note_id: string
          remind_at: string
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          id?: string
          is_active?: boolean
          note_id?: string
          remind_at?: string
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_reminders_note_user_fk"
            columns: ["note_id", "user_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      note_revisions: {
        Row: {
          content_doc_snapshot: NonNullable<Json>
          content_text_snapshot: string
          created_at: string
          id: string
          note_id: string
          revision_reason: string
          title_snapshot: string | null
          user_id: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          content_doc_snapshot: NonNullable<Json>
          content_text_snapshot: string
          created_at?: string
          id?: string
          note_id: string
          revision_reason?: string
          title_snapshot?: string | null
          user_id: string
          version_number: number
        }
        Update: {
          content_doc_snapshot?: NonNullable<Json>
          content_text_snapshot?: string
          created_at?: string
          id?: string
          note_id?: string
          revision_reason?: string
          title_snapshot?: string | null
          user_id?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "note_revisions_note_user_fk"
            columns: ["note_id", "user_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      note_tag_links: {
        Row: {
          created_at: string
          note_id: string
          tag_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          note_id: string
          tag_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          note_id?: string
          tag_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_tag_links_note_user_fk"
            columns: ["note_id", "user_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "note_tag_links_tag_user_fk"
            columns: ["tag_id", "user_id"]
            isOneToOne: false
            referencedRelation: "note_tags"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      note_tags: {
        Row: {
          color: string | null
          created_at: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      note_task_links: {
        Row: {
          created_at: string
          note_id: string
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          note_id: string
          task_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          note_id?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_task_links_note_user_fk"
            columns: ["note_id", "user_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "note_task_links_task_user_fk"
            columns: ["task_id", "user_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      notes: {
        Row: {
          content_doc: NonNullable<Json>
          content_schema_version: number
          content_text: string
          created_at: string
          deleted_at: string | null
          folder_id: string | null
          id: string
          is_favorite: boolean
          search_vector: unknown
          title: string | null
          trash_expires_at: string | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          content_doc?: NonNullable<Json>
          content_schema_version?: number
          content_text?: string
          created_at?: string
          deleted_at?: string | null
          folder_id?: string | null
          id?: string
          is_favorite?: boolean
          search_vector?: never
          title?: string | null
          trash_expires_at?: string | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          content_doc?: NonNullable<Json>
          content_schema_version?: number
          content_text?: string
          created_at?: string
          deleted_at?: string | null
          folder_id?: string | null
          id?: string
          is_favorite?: boolean
          search_vector?: never
          title?: string | null
          trash_expires_at?: string | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "notes_folder_user_fk"
            columns: ["folder_id", "user_id"]
            isOneToOne: false
            referencedRelation: "note_folders"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      notification_deliveries: {
        Row: {
          attempt_count: number
          available_at: string
          channel: string
          created_at: string
          id: string
          last_claimed_at: string | null
          last_error_code: string | null
          lease_expires_at: string | null
          lock_token: string | null
          locked_by: string | null
          max_attempts: number
          notification_id: string
          provider_message_id: string | null
          push_subscription_id: string | null
          sent_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          available_at?: string
          channel: string
          created_at?: string
          id?: string
          last_claimed_at?: string | null
          last_error_code?: string | null
          lease_expires_at?: string | null
          lock_token?: string | null
          locked_by?: string | null
          max_attempts?: number
          notification_id: string
          provider_message_id?: string | null
          push_subscription_id?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attempt_count?: number
          available_at?: string
          channel?: string
          created_at?: string
          id?: string
          last_claimed_at?: string | null
          last_error_code?: string | null
          lease_expires_at?: string | null
          lock_token?: string | null
          locked_by?: string | null
          max_attempts?: number
          notification_id?: string
          provider_message_id?: string | null
          push_subscription_id?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_deliveries_notification_fk"
            columns: ["notification_id", "user_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "notification_deliveries_push_subscription_fk"
            columns: ["push_subscription_id", "user_id"]
            isOneToOne: false
            referencedRelation: "push_subscriptions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      notification_delivery_attempts: {
        Row: {
          attempt_number: number
          created_at: string
          delivery_id: string
          elapsed_ms: number | null
          error_code: string | null
          finished_at: string | null
          id: string
          outcome: string
          provider_status_code: number | null
          push_subscription_id: string | null
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_number: number
          created_at?: string
          delivery_id: string
          elapsed_ms?: number | null
          error_code?: string | null
          finished_at?: string | null
          id?: string
          outcome: string
          provider_status_code?: number | null
          push_subscription_id?: string | null
          started_at?: string
          user_id: string
        }
        Update: {
          attempt_number?: number
          created_at?: string
          delivery_id?: string
          elapsed_ms?: number | null
          error_code?: string | null
          finished_at?: string | null
          id?: string
          outcome?: string
          provider_status_code?: number | null
          push_subscription_id?: string | null
          started_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_delivery_attempts_delivery_fk"
            columns: ["delivery_id", "user_id"]
            isOneToOne: false
            referencedRelation: "notification_deliveries"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "notification_delivery_attempts_subscription_fk"
            columns: ["push_subscription_id", "user_id"]
            isOneToOne: false
            referencedRelation: "push_subscriptions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      notification_jobs: {
        Row: {
          attempt_count: number
          available_at: string
          completed_at: string | null
          created_at: string
          id: string
          idempotency_key: string
          job_type: string
          last_error_code: string | null
          lease_expires_at: string | null
          lock_token: string | null
          locked_by: string | null
          max_attempts: number
          occurrence_key: string | null
          payload: NonNullable<Json>
          status: string
          subject_id: string | null
          subject_type: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          available_at: string
          completed_at?: string | null
          created_at?: string
          id?: string
          idempotency_key: string
          job_type: string
          last_error_code?: string | null
          lease_expires_at?: string | null
          lock_token?: string | null
          locked_by?: string | null
          max_attempts?: number
          occurrence_key?: string | null
          payload?: NonNullable<Json>
          status?: string
          subject_id?: string | null
          subject_type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          attempt_count?: number
          available_at?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          idempotency_key?: string
          job_type?: string
          last_error_code?: string | null
          lease_expires_at?: string | null
          lock_token?: string | null
          locked_by?: string | null
          max_attempts?: number
          occurrence_key?: string | null
          payload?: NonNullable<Json>
          status?: string
          subject_id?: string | null
          subject_type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_jobs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          created_at: string
          digest_mode: string
          email_enabled: boolean
          id: string
          in_app_enabled: boolean
          notification_type: string
          push_enabled: boolean
          quiet_days: number[] | null
          quiet_hours_end: string | null
          quiet_hours_start: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          digest_mode?: string
          email_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          notification_type: string
          push_enabled?: boolean
          quiet_days?: number[] | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          digest_mode?: string
          email_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          notification_type?: string
          push_enabled?: boolean
          quiet_days?: number[] | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          archived_at: string | null
          body: string | null
          created_at: string
          data: NonNullable<Json>
          expires_at: string | null
          id: string
          notification_type: string
          read_at: string | null
          route: string | null
          source_key: string | null
          source_type: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          body?: string | null
          created_at?: string
          data?: NonNullable<Json>
          expires_at?: string | null
          id?: string
          notification_type: string
          read_at?: string | null
          route?: string | null
          source_key?: string | null
          source_type?: string | null
          title: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          body?: string | null
          created_at?: string
          data?: NonNullable<Json>
          expires_at?: string | null
          id?: string
          notification_type?: string
          read_at?: string | null
          route?: string | null
          source_key?: string | null
          source_type?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_attempts: {
        Row: {
          amount: number
          authorized_at: string | null
          created_at: string
          currency: string
          failed_at: string | null
          id: string
          provider: string
          provider_payment_id: string | null
          purchase_id: string
          settled_at: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          authorized_at?: string | null
          created_at?: string
          currency?: string
          failed_at?: string | null
          id?: string
          provider: string
          provider_payment_id?: string | null
          purchase_id: string
          settled_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          authorized_at?: string | null
          created_at?: string
          currency?: string
          failed_at?: string | null
          id?: string
          provider?: string
          provider_payment_id?: string | null
          purchase_id?: string
          settled_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_attempts_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_attempts_purchase_user_fk"
            columns: ["purchase_id", "user_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      payment_events: {
        Row: {
          event_type: string
          failure_code: string | null
          id: string
          payload_hash: string
          processed_at: string | null
          processing_status: string
          provider: string
          provider_event_id: string
          received_at: string
        }
        ComputedFields: never
        Insert: {
          event_type: string
          failure_code?: string | null
          id?: string
          payload_hash: string
          processed_at?: string | null
          processing_status?: string
          provider: string
          provider_event_id: string
          received_at?: string
        }
        Update: {
          event_type?: string
          failure_code?: string | null
          id?: string
          payload_hash?: string
          processed_at?: string | null
          processing_status?: string
          provider?: string
          provider_event_id?: string
          received_at?: string
        }
        Relationships: []
      }
      planner_categories: {
        Row: {
          archived_at: string | null
          color: string | null
          created_at: string
          icon: string | null
          id: string
          is_system: boolean
          name: string
          scope: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_system?: boolean
          name: string
          scope: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_system?: boolean
          name?: string
          scope?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      product_entitlement_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          resource_type: string
          theme_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          resource_type: string
          theme_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          resource_type?: string
          theme_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_entitlement_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_entitlement_items_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "theme_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          billing_interval: string
          created_at: string
          currency: string
          current_price: number
          description: string | null
          id: string
          name: string
          product_type: string
          sku: string
          slug: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_interval?: string
          created_at?: string
          currency?: string
          current_price: number
          description?: string | null
          id?: string
          name: string
          product_type: string
          sku: string
          slug: string
          status?: string
          updated_at?: string
        }
        Update: {
          billing_interval?: string
          created_at?: string
          currency?: string
          current_price?: number
          description?: string | null
          id?: string
          name?: string
          product_type?: string
          sku?: string
          slug?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_storage_path: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_storage_path?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_storage_path?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      purchase_items: {
        Row: {
          created_at: string
          currency: string
          id: string
          line_total: number
          product_id: string
          product_snapshot: NonNullable<Json>
          purchase_id: string
          quantity: number
          unit_amount: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          line_total: number
          product_id: string
          product_snapshot: NonNullable<Json>
          purchase_id: string
          quantity?: number
          unit_amount: number
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          line_total?: number
          product_id?: string
          product_snapshot?: NonNullable<Json>
          purchase_id?: string
          quantity?: number
          unit_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_items_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          buyer_email: string
          created_at: string
          currency: string
          discount_amount: number
          id: string
          idempotency_key: string
          provider: string | null
          provider_order_id: string | null
          status: string
          subtotal_amount: number
          total_amount: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          buyer_email: string
          created_at?: string
          currency?: string
          discount_amount?: number
          id?: string
          idempotency_key: string
          provider?: string | null
          provider_order_id?: string | null
          status?: string
          subtotal_amount?: number
          total_amount?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          buyer_email?: string
          created_at?: string
          currency?: string
          discount_amount?: number
          id?: string
          idempotency_key?: string
          provider?: string | null
          provider_order_id?: string | null
          status?: string
          subtotal_amount?: number
          total_amount?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth_ciphertext: string
          created_at: string
          device_id: string
          encryption_key_version: string
          endpoint_ciphertext: string
          endpoint_fingerprint: string
          expires_at: string | null
          id: string
          last_failure_at: string | null
          last_success_at: string | null
          p256dh_ciphertext: string
          revoked_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_ciphertext: string
          created_at?: string
          device_id: string
          encryption_key_version: string
          endpoint_ciphertext: string
          endpoint_fingerprint: string
          expires_at?: string | null
          id?: string
          last_failure_at?: string | null
          last_success_at?: string | null
          p256dh_ciphertext: string
          revoked_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth_ciphertext?: string
          created_at?: string
          device_id?: string
          encryption_key_version?: string
          endpoint_ciphertext?: string
          endpoint_fingerprint?: string
          expires_at?: string | null
          id?: string
          last_failure_at?: string | null
          last_success_at?: string | null
          p256dh_ciphertext?: string
          revoked_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_device_fk"
            columns: ["device_id", "user_id"]
            isOneToOne: false
            referencedRelation: "user_devices"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          canceled_at: string | null
          created_at: string
          current_period_ends_at: string | null
          current_period_starts_at: string | null
          id: string
          product_id: string
          provider: string
          provider_subscription_id: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_ends_at?: string | null
          current_period_starts_at?: string | null
          id?: string
          product_id: string
          provider: string
          provider_subscription_id?: string | null
          status: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_ends_at?: string | null
          current_period_starts_at?: string | null
          id?: string
          product_id?: string
          provider?: string
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      sync_change_log: {
        Row: {
          change_id: number
          change_type: string
          changed_at: string
          client_operation_id: string | null
          entity_id: string
          entity_type: string
          entity_version: number | null
          metadata: NonNullable<Json>
          source_device_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          change_id?: never
          change_type: string
          changed_at?: string
          client_operation_id?: string | null
          entity_id: string
          entity_type: string
          entity_version?: number | null
          metadata?: NonNullable<Json>
          source_device_id?: string | null
          user_id: string
        }
        Update: {
          change_id?: never
          change_type?: string
          changed_at?: string
          client_operation_id?: string | null
          entity_id?: string
          entity_type?: string
          entity_version?: number | null
          metadata?: NonNullable<Json>
          source_device_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sync_change_log_device_fk"
            columns: ["source_device_id", "user_id"]
            isOneToOne: false
            referencedRelation: "user_devices"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "sync_change_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sync_cursors: {
        Row: {
          device_id: string
          id: string
          last_change_id: number
          scope: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          device_id: string
          id?: string
          last_change_id?: number
          scope?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          device_id?: string
          id?: string
          last_change_id?: number
          scope?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sync_cursors_device_fk"
            columns: ["device_id", "user_id"]
            isOneToOne: false
            referencedRelation: "user_devices"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "sync_cursors_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sync_mutation_receipts: {
        Row: {
          client_operation_id: string
          created_at: string
          device_id: string
          id: string
          operation_type: string
          response_snapshot: NonNullable<Json>
          result_entity_id: string | null
          result_entity_type: string | null
          result_status: string
          result_version: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          client_operation_id: string
          created_at?: string
          device_id: string
          id?: string
          operation_type: string
          response_snapshot?: NonNullable<Json>
          result_entity_id?: string | null
          result_entity_type?: string | null
          result_status: string
          result_version?: number | null
          user_id: string
        }
        Update: {
          client_operation_id?: string
          created_at?: string
          device_id?: string
          id?: string
          operation_type?: string
          response_snapshot?: NonNullable<Json>
          result_entity_id?: string | null
          result_entity_type?: string | null
          result_status?: string
          result_version?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sync_mutation_receipts_device_fk"
            columns: ["device_id", "user_id"]
            isOneToOne: false
            referencedRelation: "user_devices"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "sync_mutation_receipts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_event_links: {
        Row: {
          created_at: string
          event_id: string
          id: string
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          task_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_event_links_event_user_fk"
            columns: ["event_id", "user_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "task_event_links_task_user_fk"
            columns: ["task_id", "user_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      task_recurrence_rules: {
        Row: {
          category_id: string | null
          created_at: string
          ends_on: string | null
          frequency: string
          id: string
          interval_value: number
          is_active: boolean
          max_occurrences: number | null
          rule_config: NonNullable<Json>
          start_offset_days: number | null
          starts_on: string
          subtasks_template: NonNullable<Json>
          template_description: string | null
          template_priority: string
          template_title: string
          updated_at: string
          user_id: string
          weekdays: number[] | null
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          ends_on?: string | null
          frequency: string
          id?: string
          interval_value?: number
          is_active?: boolean
          max_occurrences?: number | null
          rule_config?: NonNullable<Json>
          start_offset_days?: number | null
          starts_on: string
          subtasks_template?: NonNullable<Json>
          template_description?: string | null
          template_priority?: string
          template_title: string
          updated_at?: string
          user_id: string
          weekdays?: number[] | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          ends_on?: string | null
          frequency?: string
          id?: string
          interval_value?: number
          is_active?: boolean
          max_occurrences?: number | null
          rule_config?: NonNullable<Json>
          start_offset_days?: number | null
          starts_on?: string
          subtasks_template?: NonNullable<Json>
          template_description?: string | null
          template_priority?: string
          template_title?: string
          updated_at?: string
          user_id?: string
          weekdays?: number[] | null
        }
        Relationships: [
          {
            foreignKeyName: "task_recurrence_rules_category_fk"
            columns: ["category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "planner_categories"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      task_reminders: {
        Row: {
          channel: string
          created_at: string
          custom_send_at: string | null
          id: string
          is_active: boolean
          offset_minutes: number | null
          task_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          custom_send_at?: string | null
          id?: string
          is_active?: boolean
          offset_minutes?: number | null
          task_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          custom_send_at?: string | null
          id?: string
          is_active?: boolean
          offset_minutes?: number | null
          task_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_reminders_task_user_fk"
            columns: ["task_id", "user_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      task_subtasks: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          is_completed: boolean
          position: number
          task_id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          is_completed?: boolean
          position?: number
          task_id: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          is_completed?: boolean
          position?: number
          task_id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_subtasks_task_user_fk"
            columns: ["task_id", "user_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      tasks: {
        Row: {
          category_id: string | null
          completed_at: string | null
          created_at: string
          deleted_at: string | null
          description: string | null
          due_date: string | null
          id: string
          occurrence_key: string | null
          priority: string
          recurrence_rule_id: string | null
          start_date: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          completed_at?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          occurrence_key?: string | null
          priority?: string
          recurrence_rule_id?: string | null
          start_date?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category_id?: string | null
          completed_at?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          occurrence_key?: string | null
          priority?: string
          recurrence_rule_id?: string | null
          start_date?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_category_fk"
            columns: ["category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "planner_categories"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "tasks_recurrence_rule_user_fk"
            columns: ["recurrence_rule_id", "user_id"]
            isOneToOne: false
            referencedRelation: "task_recurrence_rules"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      theme_catalog: {
        Row: {
          category_slug: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          preview_assets: NonNullable<Json>
          slug: string
          status: string
          theme_config: NonNullable<Json>
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          category_slug?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          preview_assets?: NonNullable<Json>
          slug: string
          status?: string
          theme_config?: NonNullable<Json>
          updated_at?: string
          version?: number
        }
        Update: {
          category_slug?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          preview_assets?: NonNullable<Json>
          slug?: string
          status?: string
          theme_config?: NonNullable<Json>
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      user_devices: {
        Row: {
          app_version: string | null
          created_at: string
          device_label: string | null
          id: string
          last_seen_at: string
          platform: string
          revoked_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          created_at?: string
          device_label?: string | null
          id?: string
          last_seen_at?: string
          platform?: string
          revoked_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          app_version?: string | null
          created_at?: string
          device_label?: string | null
          id?: string
          last_seen_at?: string
          platform?: string
          revoked_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_devices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          appearance: string
          created_at: string
          currency: string
          date_format: string
          locale: string
          timezone: string
          updated_at: string
          user_id: string
          week_starts_on: number
        }
        ComputedFields: never
        Insert: {
          appearance?: string
          created_at?: string
          currency?: string
          date_format?: string
          locale?: string
          timezone?: string
          updated_at?: string
          user_id: string
          week_starts_on?: number
        }
        Update: {
          appearance?: string
          created_at?: string
          currency?: string
          date_format?: string
          locale?: string
          timezone?: string
          updated_at?: string
          user_id?: string
          week_starts_on?: number
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      advance_sync_cursor: {
        Args: { p_device_id: string; p_last_change_id: number; p_scope: string }
        Returns: number
      }
      claim_notification_deliveries: {
        Args: {
          p_batch_size?: number
          p_lease_seconds?: number
          p_worker_id: string
        }
        Returns: {
          attempt_count: number
          channel: string
          delivery_id: string
          lease_expires_at: string
          lock_token: string
          max_attempts: number
          notification_body: string
          notification_data: Json
          notification_id: string
          notification_route: string
          notification_title: string
          push_subscription_id: string
          user_id: string
        }[]
      }
      claim_notification_jobs: {
        Args: {
          p_batch_size?: number
          p_lease_seconds?: number
          p_worker_id: string
        }
        Returns: {
          attempt_count: number
          job_id: string
          job_type: string
          lease_expires_at: string
          lock_token: string
          max_attempts: number
          payload: Json
          user_id: string
        }[]
      }
      finish_notification_delivery: {
        Args: {
          p_delivery_id: string
          p_elapsed_ms?: number
          p_error_code?: string
          p_lock_token: string
          p_outcome: string
          p_provider_message_id?: string
          p_provider_status_code?: number
          p_retry_at?: string
        }
        Returns: string
      }
      finish_notification_job: {
        Args: {
          p_error_code?: string
          p_job_id: string
          p_lock_token: string
          p_retry_at?: string
          p_succeeded: boolean
        }
        Returns: string
      }
      purge_note_with_version: {
        Args: { p_expected_version: number; p_note_id: string }
        Returns: string
      }
      record_sync_change: {
        Args: {
          p_change_type: string
          p_client_operation_id?: string
          p_entity_id: string
          p_entity_type: string
          p_entity_version?: number
          p_metadata?: Json
          p_source_device_id?: string
          p_user_id: string
        }
        Returns: number
      }
      set_note_deleted_with_version: {
        Args: {
          p_deleted: boolean
          p_expected_version: number
          p_note_id: string
          p_trash_expires_at?: string
        }
        Returns: {
          new_version: number
          note_id: string
          saved_at: string
        }[]
      }
      update_note_with_version: {
        Args: {
          p_content_doc: Json
          p_content_text: string
          p_expected_version: number
          p_folder_id: string
          p_is_favorite: boolean
          p_note_id: string
          p_title: string
        }
        Returns: {
          new_version: number
          note_id: string
          saved_at: string
        }[]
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
