"use client";

import React from "react";
import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { useFormContext, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VENDOR_CATALOG, VENDOR_EMOJI } from "@/config/pricing";
import type { AiVendor } from "@/types/audit";

interface SubscriptionRowProps {
  rowIndex: number;
  onDelete: () => void;
  deletable: boolean;
}

export function SubscriptionRow({
  rowIndex,
  onDelete,
  deletable,
}: SubscriptionRowProps) {
  const {
    register,
    watch,
    control,
    formState: { errors },
  } = useFormContext();

  const chosenVendor = watch(`subscriptions.${rowIndex}.vendor`) as
    | AiVendor
    | undefined;
  const vendorCatalog = chosenVendor ? VENDOR_CATALOG[chosenVendor] : null;

  const rowErrors = (
    errors.subscriptions as Record<string, unknown>[] | undefined
  )?.[rowIndex] as Record<string, { message?: string }> | undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.18 }}
      className="relative p-5 rounded-xl border border-border bg-card hover:border-border/80 transition-colors"
      role="group"
      aria-label={`Subscription ${rowIndex + 1}`}
    >
      {/* Row header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {chosenVendor && (
            <span className="text-xl" aria-hidden="true">
              {VENDOR_EMOJI[chosenVendor]}
            </span>
          )}
          <span className="text-sm font-medium text-muted-foreground">
            Subscription {rowIndex + 1}
          </span>
        </div>
        {deletable && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDelete}
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            aria-label={`Remove subscription ${rowIndex + 1}`}
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Vendor selector */}
        <div className="sm:col-span-2">
          <Label
            htmlFor={`subscriptions.${rowIndex}.vendor`}
            className="mb-1.5 block"
          >
            AI Tool{" "}
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
          <Controller
            name={`subscriptions.${rowIndex}.vendor`}
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id={`subscriptions.${rowIndex}.vendor`}
                  aria-describedby={
                    rowErrors?.vendor
                      ? `subscriptions.${rowIndex}.vendor-error`
                      : undefined
                  }
                >
                  <SelectValue placeholder="Select a tool..." />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(VENDOR_CATALOG).map(([key, catalog]) => (
                    <SelectItem key={key} value={key}>
                      <span className="flex items-center gap-2">
                        <span aria-hidden="true">
                          {VENDOR_EMOJI[key as AiVendor]}
                        </span>
                        {catalog.displayName}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {rowErrors?.vendor && (
            <p
              id={`subscriptions.${rowIndex}.vendor-error`}
              className="mt-1 text-xs text-destructive"
              role="alert"
            >
              {rowErrors.vendor.message}
            </p>
          )}
        </div>

        {/* Plan selector */}
        <div>
          <Label
            htmlFor={`subscriptions.${rowIndex}.planId`}
            className="mb-1.5 block"
          >
            Current Plan{" "}
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
          <Controller
            name={`subscriptions.${rowIndex}.planId`}
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={!chosenVendor}
              >
                <SelectTrigger id={`subscriptions.${rowIndex}.planId`}>
                  <SelectValue
                    placeholder={
                      chosenVendor ? "Select plan..." : "Select tool first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {vendorCatalog?.plans.map((plan) => (
                    <SelectItem key={plan.planId} value={plan.planId}>
                      <span className="flex items-center justify-between gap-4 w-full">
                        <span>{plan.displayName}</span>
                        <span className="text-muted-foreground text-xs">
                          {plan.pricePerSeatMonthly === 0
                            ? "Free"
                            : `$${plan.pricePerSeatMonthly}/seat`}
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {rowErrors?.planId && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              {rowErrors.planId.message}
            </p>
          )}
        </div>

        {/* Seat count */}
        <div>
          <Label
            htmlFor={`subscriptions.${rowIndex}.seatCount`}
            className="mb-1.5 block"
          >
            Seats{" "}
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
          <Input
            id={`subscriptions.${rowIndex}.seatCount`}
            type="number"
            min={1}
            max={10000}
            placeholder="1"
            hasError={!!rowErrors?.seatCount}
            {...register(`subscriptions.${rowIndex}.seatCount`, {
              valueAsNumber: true,
            })}
          />
          {rowErrors?.seatCount && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              {rowErrors.seatCount.message}
            </p>
          )}
        </div>

        {/* Monthly bill */}
        <div className="sm:col-span-2">
          <Label
            htmlFor={`subscriptions.${rowIndex}.monthlyBill`}
            className="mb-1.5 block"
          >
            Monthly Bill (USD){" "}
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
          <div className="relative">
            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm"
              aria-hidden="true"
            >
              $
            </span>
            <Input
              id={`subscriptions.${rowIndex}.monthlyBill`}
              type="number"
              min={0}
              step={0.01}
              placeholder="0.00"
              className="pl-7"
              hasError={!!rowErrors?.monthlyBill}
              aria-describedby={`subscriptions.${rowIndex}.monthlyBill-hint`}
              {...register(`subscriptions.${rowIndex}.monthlyBill`, {
                valueAsNumber: true,
              })}
            />
          </div>
          <p
            id={`subscriptions.${rowIndex}.monthlyBill-hint`}
            className="mt-1 text-xs text-muted-foreground"
          >
            Your actual monthly invoice amount
          </p>
          {rowErrors?.monthlyBill && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              {rowErrors.monthlyBill.message}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
