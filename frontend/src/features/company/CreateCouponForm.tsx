import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { createCoupon } from '@/api/companyCoupons'
import { queryKeys } from '@/api/queryKeys'
import { getFieldErrors, toDisplayMessage } from '@/api/problemDetail'
import type { CreateCouponRequest } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import {
  createCouponSchema,
  type CreateCouponFormInput,
  type CreateCouponFormValues,
} from './schemas'

const FIELD_NAMES = [
  'category',
  'title',
  'startDate',
  'endDate',
  'amount',
  'description',
  'price',
  'image',
] as const

interface CreateCouponFormProps {
  onDone: () => void
}

/** `id` is never a form field - the backend reads the coupon's UUID from
 *  the request body instead of minting one server-side (see
 *  CreateCouponRequest's own comment), so it's generated here at submit
 *  time and never shown to the company creating the coupon. */
export function CreateCouponForm({ onDone }: CreateCouponFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateCouponFormInput, unknown, CreateCouponFormValues>({
    resolver: zodResolver(createCouponSchema),
  })

  const mutation = useMutation({
    mutationFn: (request: CreateCouponRequest) => createCoupon(request),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.myCoupons() })
      void queryClient.invalidateQueries({ queryKey: queryKeys.companyStats() })
      // The form closing and the new row appearing in the list already
      // imply success, but this toast is what a company owner actually
      // reads at a glance instead of having to notice the diff themselves.
      toast.success(`"${created.title}" created`)
      onDone()
    },
    onError: (error) => {
      const fieldErrors = getFieldErrors(error)
      if (fieldErrors) {
        for (const [field, message] of Object.entries(fieldErrors)) {
          if ((FIELD_NAMES as readonly string[]).includes(field)) {
            setError(field as (typeof FIELD_NAMES)[number], { message })
          }
        }
      } else {
        setFormError(toDisplayMessage(error))
      }
    },
  })

  async function onSubmit(values: CreateCouponFormValues) {
    setFormError(null)
    try {
      // Awaited (not mutation.mutate, fire-and-forget) so handleSubmit's
      // own promise - and with it, react-hook-form's isSubmitting - stays
      // true for the actual network round trip, not just the synchronous
      // part of this function. Without the await, isSubmitting flips back
      // to false immediately, the submit button re-enables mid-request,
      // and a double-click posts two coupons (each with its own fresh
      // crypto.randomUUID(), so the backend's id-collision check never
      // catches it).
      await mutation.mutateAsync({
        id: crypto.randomUUID(),
        category: values.category,
        title: values.title,
        startDate: values.startDate,
        endDate: values.endDate,
        amount: values.amount,
        description: values.description,
        price: values.price,
        image: values.image || undefined,
      })
    } catch {
      // Already handled by the mutation's own onError below (field errors
      // or formError) - caught here only so this rejection doesn't
      // surface as an unhandled promise rejection.
    }
  }

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>New coupon</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Title" error={errors.title?.message} {...register('title')} />
            <Input
              label="Category"
              error={errors.category?.message}
              {...register('category')}
            />
            <Input
              label="Start date"
              type="date"
              error={errors.startDate?.message}
              {...register('startDate')}
            />
            <Input
              label="End date"
              type="date"
              error={errors.endDate?.message}
              {...register('endDate')}
            />
            <Input
              label="Price"
              type="number"
              min={0}
              step="0.01"
              error={errors.price?.message}
              {...register('price')}
            />
            <Input
              label="Amount in stock"
              type="number"
              min={0}
              step="1"
              error={errors.amount?.message}
              {...register('amount')}
            />
          </div>

          <Textarea
            label="Description"
            error={errors.description?.message}
            {...register('description')}
          />
          <Input
            label="Image URL"
            hint="Optional"
            error={errors.image?.message}
            {...register('image')}
          />

          {formError && (
            <p role="alert" className="text-sm text-danger">
              {formError}
            </p>
          )}

          <div className="flex gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create coupon'}
            </Button>
            <Button type="button" variant="ghost" onClick={onDone}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
