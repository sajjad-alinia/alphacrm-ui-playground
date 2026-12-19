import { Info, Plus, ScrollText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function TypographyDemo() {
  const { t } = useTranslation();

  const bulletKeys = ["b1", "b2", "b3", "b4"] as const;

  return (
    <Card data-testid="typography-section">
      <CardHeader className="gap-3">
        <div>
          <Badge variant="secondary">{t("typography.badge")}</Badge>
        </div>
        <CardTitle className="text-xl leading-snug tracking-tight sm:text-2xl">
          {t("typography.heading")}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5 text-sm leading-7 sm:text-base">
        <div className="text-muted-foreground space-y-3">
          <p>{t("typography.p1")}</p>
          <p>{t("typography.p2")}</p>
          <p>
            {t("typography.p3Prefix")}
            <strong className="text-foreground font-semibold">{t("typography.p3Bold")}</strong>
            {t("typography.p3Suffix")}
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-foreground text-sm font-semibold">{t("typography.bulletsTitle")}</h3>
          <ul className="text-muted-foreground list-disc space-y-1.5 ps-5 text-sm leading-6">
            {bulletKeys.map((key) => (
              <li key={key}>{t(`typography.bullets.${key}`)}</li>
            ))}
          </ul>
        </div>

        <Alert className="bg-muted/40 border-primary/20">
          <Info className="text-primary size-4" aria-hidden="true" />
          <AlertTitle>{t("typography.infoTitle")}</AlertTitle>
          <AlertDescription>{t("typography.infoMessage")}</AlertDescription>
        </Alert>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-3 border-t pt-6">
        <Button type="button">
          <Plus className="size-4" aria-hidden="true" />
          <span>{t("typography.primaryButton")}</span>
        </Button>
        <Button type="button" variant="secondary">
          <ScrollText className="size-4" aria-hidden="true" />
          <span>{t("typography.secondaryButton")}</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
