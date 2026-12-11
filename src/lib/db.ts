
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "citas": {
                  Row: {
                    "clinica_id": string,"comentario": string | null,"created_at": string,"dueno_id": string,"estado": string,"fecha": string,"hora": string,"id": string,"mascota_id": string,"motivo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "clinica_id": string,"comentario"?: string | null,"created_at"?: string,"dueno_id"?: string,"estado"?: string,"fecha": string,"hora": string,"id"?: string,"mascota_id": string,"motivo": string
                  }
                  Update: {
                    "clinica_id"?: string,"comentario"?: string | null,"created_at"?: string,"dueno_id"?: string,"estado"?: string,"fecha"?: string,"hora"?: string,"id"?: string,"mascota_id"?: string,"motivo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "citas_clinica_id_fkey"
      columns: ["clinica_id"]
isOneToOne: false
      referencedRelation: "clinicas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "citas_dueno_id_fkey"
      columns: ["dueno_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "citas_mascota_id_fkey"
      columns: ["mascota_id"]
isOneToOne: false
      referencedRelation: "mascotas"
      referencedColumns: ["id"]
    }
                  ]
                },"clinicas": {
                  Row: {
                    "atiende_24h": boolean,"created_at": string,"direccion": string | null,"horario": string | null,"id": string,"nombre": string,"servicios": NonNullable<Json>,"slug": string,"telefono": string | null,"telefono_emergencia": string | null,"whatsapp": string | null,"zona": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "atiende_24h"?: boolean,"created_at"?: string,"direccion"?: string | null,"horario"?: string | null,"id"?: string,"nombre": string,"servicios"?: NonNullable<Json>,"slug": string,"telefono"?: string | null,"telefono_emergencia"?: string | null,"whatsapp"?: string | null,"zona"?: string | null
                  }
                  Update: {
                    "atiende_24h"?: boolean,"created_at"?: string,"direccion"?: string | null,"horario"?: string | null,"id"?: string,"nombre"?: string,"servicios"?: NonNullable<Json>,"slug"?: string,"telefono"?: string | null,"telefono_emergencia"?: string | null,"whatsapp"?: string | null,"zona"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"mascotas": {
                  Row: {
                    "castrado": boolean,"clinica_id": string | null,"codigo": string,"created_at": string,"dueno_id": string,"especie": string,"id": string,"microchip": string | null,"nacimiento": string | null,"nombre": string,"peso_kg": number | null,"raza": string | null,"sexo": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "castrado"?: boolean,"clinica_id"?: string | null,"codigo"?: string,"created_at"?: string,"dueno_id": string,"especie": string,"id"?: string,"microchip"?: string | null,"nacimiento"?: string | null,"nombre": string,"peso_kg"?: number | null,"raza"?: string | null,"sexo"?: string | null
                  }
                  Update: {
                    "castrado"?: boolean,"clinica_id"?: string | null,"codigo"?: string,"created_at"?: string,"dueno_id"?: string,"especie"?: string,"id"?: string,"microchip"?: string | null,"nacimiento"?: string | null,"nombre"?: string,"peso_kg"?: number | null,"raza"?: string | null,"sexo"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "mascotas_clinica_id_fkey"
      columns: ["clinica_id"]
isOneToOne: false
      referencedRelation: "clinicas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mascotas_dueno_id_fkey"
      columns: ["dueno_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"perfiles": {
                  Row: {
                    "avisos_correo": boolean,"avisos_whatsapp": boolean,"clinica_id": string | null,"id": string,"nombre": string,"rol": string,"telefono": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "avisos_correo"?: boolean,"avisos_whatsapp"?: boolean,"clinica_id"?: string | null,"id": string,"nombre"?: string,"rol"?: string,"telefono"?: string | null
                  }
                  Update: {
                    "avisos_correo"?: boolean,"avisos_whatsapp"?: boolean,"clinica_id"?: string | null,"id"?: string,"nombre"?: string,"rol"?: string,"telefono"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "perfiles_clinica_id_fkey"
      columns: ["clinica_id"]
isOneToOne: false
      referencedRelation: "clinicas"
      referencedColumns: ["id"]
    }
                  ]
                },"recordatorios_enviados": {
                  Row: {
                    "enviado_at": string,"tipo": string,"vacuna_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "enviado_at"?: string,"tipo": string,"vacuna_id": string
                  }
                  Update: {
                    "enviado_at"?: string,"tipo"?: string,"vacuna_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recordatorios_enviados_vacuna_id_fkey"
      columns: ["vacuna_id"]
isOneToOne: false
      referencedRelation: "vacunas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recordatorios_enviados_vacuna_id_fkey"
      columns: ["vacuna_id"]
isOneToOne: false
      referencedRelation: "vacunas_estado"
      referencedColumns: ["id"]
    }
                  ]
                },"vacunas": {
                  Row: {
                    "aplicada": string,"clinica_id": string | null,"created_at": string,"id": string,"lote": string | null,"mascota_id": string,"nombre": string,"proxima_dosis": string | null,"registrada_por": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "aplicada": string,"clinica_id"?: string | null,"created_at"?: string,"id"?: string,"lote"?: string | null,"mascota_id": string,"nombre": string,"proxima_dosis"?: string | null,"registrada_por"?: string | null
                  }
                  Update: {
                    "aplicada"?: string,"clinica_id"?: string | null,"created_at"?: string,"id"?: string,"lote"?: string | null,"mascota_id"?: string,"nombre"?: string,"proxima_dosis"?: string | null,"registrada_por"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "vacunas_clinica_id_fkey"
      columns: ["clinica_id"]
isOneToOne: false
      referencedRelation: "clinicas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vacunas_mascota_id_fkey"
      columns: ["mascota_id"]
isOneToOne: false
      referencedRelation: "mascotas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vacunas_registrada_por_fkey"
      columns: ["registrada_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "vacunas_estado": {
                  Row: {
                    "aplicada": string,"clinica": string | null,"clinica_id": string | null,"created_at": string,"dias_restantes": number | null,"estado": string | null,"id": string,"lote": string | null,"mascota_id": string,"nombre": string,"proxima_dosis": string | null,"registrada_por": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "vacunas_clinica_id_fkey"
      columns: ["clinica_id"]
isOneToOne: false
      referencedRelation: "clinicas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vacunas_mascota_id_fkey"
      columns: ["mascota_id"]
isOneToOne: false
      referencedRelation: "mascotas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vacunas_registrada_por_fkey"
      columns: ["registrada_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "buscar_mascota_por_codigo":
{ Args: { "p_codigo": string }; Returns: {
              "especie": string,"id": string,"nombre": string,"raza": string
            }[]
                           },
"es_dueno_de":
{ Args: { "m": string }; Returns: boolean
                           },
"historial_por_codigo":
{ Args: { "p_codigo": string }; Returns: {
              "aplicada": string,"clinica": string,"nombre": string,"proxima_dosis": string
            }[]
                           },
"hoy_cr":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"mi_clinica":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"nuevo_codigo":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"recordatorios_pendientes":
{ Args: Record<PropertyKey, never>; Returns: {
              "clinica": string,"correo": string,"dias": number,"dueno": string,"mascota": string,"proxima_dosis": string,"tipo": string,"vacuna": string,"vacuna_id": string
            }[]
                           },
"registrar_vacuna_clinica":
{ Args: { "p_aplicada": string,"p_codigo": string,"p_lote"?: string,"p_nombre": string,"p_proxima"?: string }; Returns: string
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
