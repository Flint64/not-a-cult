"use client";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Fragment } from "react/jsx-runtime";
import { Input } from "./ui/input";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useQueryStates } from "nuqs";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MEDIA_TYPES, searchSchema } from "@/validation/search";
import z from "zod";
import { searchOptions, searchParsers } from "@/lib/search-params";
import { useEffect } from "react";

export default function ClientSearch() {
  const anchor = useComboboxAnchor();

  const [filters, setFilters] = useQueryStates(searchParsers, searchOptions);

  const form = useForm<z.infer<typeof searchSchema>>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      searchTerm: filters.searchTerm,
      types: filters.types,
    },
  });

  // Re-sync the form whenever the URL changes (badge clicks, back/forward, shared links)
  const typesKey = filters.types.join(",");
  useEffect(() => {
    form.reset({
      searchTerm: filters.searchTerm,
      types: filters.types,
    });
    // typesKey keeps the effect from firing on every render if the array
    // reference changes while its contents don't
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.searchTerm, typesKey]);

  async function onSubmit(values: z.infer<typeof searchSchema>) {
    try {
      await setFilters({
        searchTerm: values.searchTerm,
        types: values.types,
        page: 1,
      });
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="text-white flex gap-3"
    >
      <div>
        <div className="dark md:min-w-70 w-40">
          <Controller
            control={form.control}
            name="types"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Type:</FieldLabel>
                <Combobox
                  multiple
                  autoHighlight
                  items={MEDIA_TYPES}
                  value={field.value}
                  onValueChange={(next) => {
                    field.onChange(next);
                    if (next.length === 0 && filters.types.length > 0) {
                      setFilters({ types: [], page: 1 });
                    }
                  }}
                >
                  <ComboboxChips ref={anchor} className="w-full max-w-xs">
                    <ComboboxValue>
                      {(values) => (
                        <Fragment>
                          {values.map((value: string) => (
                            <ComboboxChip key={value}>{value}</ComboboxChip>
                          ))}
                          <ComboboxChipsInput />
                        </Fragment>
                      )}
                    </ComboboxValue>
                  </ComboboxChips>
                  <ComboboxContent anchor={anchor}>
                    <ComboboxEmpty>No items found.</ComboboxEmpty>
                    <ComboboxList>
                      {(item) => (
                        <ComboboxItem key={item} value={item}>
                          {item}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>
      </div>
      <div className="md:min-w-70 w-50">
        <Controller
          control={form.control}
          name="searchTerm"
          render={({ field, fieldState }) => (
            <>
              <FieldLabel className="mb-2" htmlFor={field.name}>
                Search:
              </FieldLabel>
              <Field
                data-invalid={fieldState.invalid}
                orientation={"horizontal"}
              >
                <Input
                  {...field}
                  id={field.name}
                  type="search"
                  placeholder="Search..."
                  onChange={(e) => {
                    field.onChange(e);
                    if (
                      e.target.value.trim() === "" &&
                      filters.searchTerm !== ""
                    ) {
                      setFilters({ searchTerm: "", page: 1 });
                    }
                  }}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
                <Button variant={"nav"} type="submit">
                  Search
                </Button>
                <Button
                  variant={"nav"}
                  type="button"
                  onClick={() => {
                    form.reset({ searchTerm: "", types: [] });
                    setFilters({ searchTerm: "", types: [], page: 1 });
                  }}
                >
                  Clear
                </Button>
              </Field>
            </>
          )}
        />
      </div>
    </form>
  );
}
