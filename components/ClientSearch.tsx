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
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

const frameworks = ["Anime", "Movie", "Series"] as const;

export default function ClientSearch() {
  const anchor = useComboboxAnchor();

  return (
    <div className="text-white flex gap-3">
      <div>
        <Label className="mb-2">Type:</Label>
        <div className="dark md:min-w-70 w-40">
          <Combobox multiple autoHighlight items={frameworks}>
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
        </div>
      </div>
      <div className="md:min-w-70 w-50">
        <Label className="mb-2">Search:</Label>
        <Field orientation="horizontal">
          <Input type="search" placeholder="Search..." />
          <Button variant={"nav"}>Search</Button>
        </Field>
      </div>
    </div>
  );
}
