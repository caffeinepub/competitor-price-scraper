import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";

actor {
  public type Competitor = {
    id : Nat;
    name : Text;
    websiteUrl : Text;
    category : Text;
    isActive : Bool;
    lastScraped : Int;
  };

  public type PriceRecord = {
    competitorId : Nat;
    productName : Text;
    price : Float;
    currency : Text;
    scrapedTimestamp : Int;
  };

  public type Alert = {
    id : Nat;
    competitorId : Nat;
    product : Text;
    thresholdPrice : Float;
    alertTriggered : Bool;
  };

  public type DashboardStats = {
    totalCompetitors : Nat;
    totalPriceRecords : Nat;
    alertsTriggeredCount : Nat;
  };

  var nextCompetitorId = 1;
  var nextAlertId = 1;

  let competitors = Map.empty<Nat, Competitor>();
  let priceRecords = Map.empty<Nat, PriceRecord>();
  let alerts = Map.empty<Nat, Alert>();

  public shared ({ caller }) func addCompetitor(name : Text, url : Text, category : Text) : async Competitor {
    let competitor : Competitor = {
      id = nextCompetitorId;
      name;
      websiteUrl = url;
      category;
      isActive = true;
      lastScraped = 0;
    };
    competitors.add(nextCompetitorId, competitor);
    nextCompetitorId += 1;
    competitor;
  };

  public shared ({ caller }) func updateCompetitor(id : Nat, name : Text, url : Text, category : Text, isActive : Bool) : async Competitor {
    let competitor = competitors.get(id);
    switch (competitor) {
      case (null) {
        Runtime.trap("Competitor not found");
      };
      case (?existing) {
        let updated : Competitor = {
          id;
          name;
          websiteUrl = url;
          category;
          isActive;
          lastScraped = existing.lastScraped;
        };
        competitors.add(id, updated);
        updated;
      };
    };
  };

  public shared ({ caller }) func triggerScrape(competitorId : Nat) : async [PriceRecord] {
    switch (competitors.get(competitorId)) {
      case (null) { Runtime.trap("Competitor not found") };
      case (?comp) {
        let now = Time.now();
        let newRecord : PriceRecord = {
          competitorId;
          productName = "Sample Product";
          price = 9.99;
          currency = "USD";
          scrapedTimestamp = now;
        };
        priceRecords.add(competitorId, newRecord);

        updateCompetitorLastScrape(comp, now);

        [newRecord];
      };
    };
  };

  func updateCompetitorLastScrape(comp : Competitor, timestamp : Int) {
    let updated : Competitor = {
      comp with lastScraped = timestamp;
    };
    competitors.add(comp.id, updated);
  };

  public query ({ caller }) func getCompetitorPrices(competitorId : Nat) : async [PriceRecord] {
    let records = priceRecords.values().toArray();
    records.filter(func(p) { p.competitorId == competitorId });
  };

  public query ({ caller }) func getAllRecentPrices() : async [PriceRecord] {
    priceRecords.values().toArray();
  };

  public shared ({ caller }) func addPriceAlert(competitorId : Nat, product : Text, threshold : Float) : async Alert {
    let alert : Alert = {
      id = nextAlertId;
      competitorId;
      product;
      thresholdPrice = threshold;
      alertTriggered = false;
    };
    alerts.add(nextAlertId, alert);
    nextAlertId += 1;
    alert;
  };

  public shared ({ caller }) func checkAlerts() : async [Alert] {
    let triggeredAlerts = alerts.values().toArray().filter(
      func(alert) { not alert.alertTriggered }
    );

    for (alert in triggeredAlerts.values()) {
      let competitorRecords = priceRecords.values().find(
        func(pr) {
          pr.competitorId == alert.competitorId and pr.productName == alert.product;
        }
      );

      switch (competitorRecords) {
        case (?pr) {
          if (pr.price < alert.thresholdPrice) {
            let updated : Alert = {
              alert with alertTriggered = true;
            };
            alerts.add(alert.id, updated);
          };
        };
        case (null) {};
      };
    };

    alerts.values().toArray().filter(func(a) { a.alertTriggered });
  };

  public query ({ caller }) func getDashboardStats() : async DashboardStats {
    {
      totalCompetitors = competitors.size();
      totalPriceRecords = priceRecords.size();
      alertsTriggeredCount = alerts.values().toArray().filter(func(a) { a.alertTriggered }).size();
    };
  };

  public query ({ caller }) func getAllCompetitors() : async [Competitor] {
    competitors.values().toArray();
  };

  public query ({ caller }) func getAllAlerts() : async [Alert] {
    alerts.values().toArray();
  };

  public query ({ caller }) func getCompetitor(id : Nat) : async ?Competitor {
    competitors.get(id);
  };

  public shared ({ caller }) func deleteCompetitor(id : Nat) : async () {
    switch (competitors.get(id)) {
      case (null) { Runtime.trap("Competitor not found") };
      case (?_) {
        competitors.remove(id);
      };
    };
  };

  public shared ({ caller }) func deleteAlert(id : Nat) : async () {
    switch (alerts.get(id)) {
      case (null) { Runtime.trap("Alert not found") };
      case (?_) {
        alerts.remove(id);
      };
    };
  };
};
