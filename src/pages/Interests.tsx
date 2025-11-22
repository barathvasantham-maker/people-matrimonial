import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Heart, Check, X, Eye, Clock, Calendar } from "lucide-react";
import { format } from "date-fns";

interface Interest {
  id: string;
  sender_user_id: string;
  receiver_profile_id: string;
  status: "pending" | "accepted" | "declined";
  message: string | null;
  created_at: string;
  responded_at: string | null;
  profile?: {
    id: string;
    gender: string;
    date_of_birth: string;
    height_cm: number | null;
    religion: string | null;
    caste: string | null;
    mother_tongue_id: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    photos: string[];
    owner_user_id: string;
  };
}

type InterestTab = "received" | "sent" | "accepted" | "declined";

const Interests = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [interests, setInterests] = useState<Interest[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<InterestTab>("received");
  const [filters, setFilters] = useState({
    ageMin: "",
    ageMax: "",
    religion: "",
    searchDate: "",
  });
  const [userProfileId, setUserProfileId] = useState<string | null>(null);
  const [motherTongues, setMotherTongues] = useState<any[]>([]);

  useEffect(() => {
    fetchMotherTongues();
  }, []);

  const fetchMotherTongues = async () => {
    const { data } = await supabase
      .from('mother_tongue_master')
      .select('*')
      .eq('is_active', true);
    if (data) setMotherTongues(data);
  };

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  useEffect(() => {
    if (userProfileId) {
      fetchInterests(activeTab);
    }
  }, [activeTab, userProfileId]);

  const fetchUserProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id")
        .eq("owner_user_id", user.id)
        .single();

      if (error) throw error;
      setUserProfileId(data?.id || null);
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  const fetchInterests = async (tab: InterestTab) => {
    if (!user || !userProfileId) return;

    setLoading(true);
    try {
      let query = supabase.from("interests").select(`
        *,
        profile:receiver_profile_id (
          id, gender, date_of_birth, height_cm, religion, caste, mother_tongue_id,
          city, state, country, photos, owner_user_id
        )
      `);

      // Filter based on tab
      if (tab === "received") {
        query = query
          .eq("receiver_profile_id", userProfileId)
          .eq("status", "pending")
          .order("created_at", { ascending: false });
      } else if (tab === "sent") {
        query = query
          .eq("sender_user_id", user.id)
          .order("created_at", { ascending: false });
      } else if (tab === "accepted") {
        query = query
          .eq("status", "accepted")
          .or(`receiver_profile_id.eq.${userProfileId},sender_user_id.eq.${user.id}`)
          .order("responded_at", { ascending: false });
      } else if (tab === "declined") {
        query = query
          .eq("status", "declined")
          .or(`receiver_profile_id.eq.${userProfileId},sender_user_id.eq.${user.id}`)
          .order("responded_at", { ascending: false });
      }

      const { data, error } = await query;

      if (error) throw error;

      // For sent interests, we need to fetch the receiver's profile
      if (tab === "sent" || tab === "accepted" || tab === "declined") {
        const interestsWithProfiles = await Promise.all(
          (data || []).map(async (interest) => {
            if (interest.sender_user_id === user.id) {
              // Fetch receiver's profile
              const { data: profile } = await supabase
                .from("profiles")
                .select("id, gender, date_of_birth, height_cm, religion, caste, mother_tongue_id, city, state, country, photos, owner_user_id")
                .eq("id", interest.receiver_profile_id)
                .single();
              
              return { ...interest, profile };
            } else {
              // Fetch sender's profile
              const { data: senderProfile } = await supabase
                .from("profiles")
                .select("id, gender, date_of_birth, height_cm, religion, caste, mother_tongue_id, city, state, country, photos, owner_user_id")
                .eq("owner_user_id", interest.sender_user_id)
                .single();
              
              return { ...interest, profile: senderProfile };
            }
          })
        );
        setInterests(interestsWithProfiles);
      } else {
        setInterests(data || []);
      }
    } catch (error: any) {
      console.error("Error fetching interests:", error);
      toast.error("Failed to load interests");
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (interestId: string, senderUserId: string) => {
    try {
      const { error } = await supabase
        .from("interests")
        .update({ status: "accepted", responded_at: new Date().toISOString() })
        .eq("id", interestId);

      if (error) throw error;

      toast.success("Interest accepted! You can now connect via chat.");

      // Refresh and switch to accepted tab
      setActiveTab("accepted");
      fetchInterests("accepted");
    } catch (error: any) {
      console.error("Error accepting interest:", error);
      toast.error("Failed to accept interest");
    }
  };

  const handleDecline = async (interestId: string) => {
    try {
      const { error } = await supabase
        .from("interests")
        .update({ status: "declined", responded_at: new Date().toISOString() })
        .eq("id", interestId);

      if (error) throw error;

      toast.success("Interest declined");
      fetchInterests(activeTab);
    } catch (error: any) {
      console.error("Error declining interest:", error);
      toast.error("Failed to decline interest");
    }
  };

  const clearFilters = () => {
    setFilters({ ageMin: "", ageMax: "", religion: "", searchDate: "" });
  };

  const getFilteredInterests = () => {
    let filtered = [...interests];

    if (filters.ageMin || filters.ageMax) {
      filtered = filtered.filter((interest) => {
        if (!interest.profile?.date_of_birth) return false;
        const age = calculateAge(interest.profile.date_of_birth);
        const minAge = filters.ageMin ? parseInt(filters.ageMin) : 0;
        const maxAge = filters.ageMax ? parseInt(filters.ageMax) : 100;
        return age >= minAge && age <= maxAge;
      });
    }

    if (filters.religion) {
      filtered = filtered.filter(
        (interest) => interest.profile?.religion?.toLowerCase().includes(filters.religion.toLowerCase())
      );
    }

    if (filters.searchDate) {
      filtered = filtered.filter((interest) => {
        const interestDate = format(new Date(interest.created_at), "yyyy-MM-dd");
        return interestDate === filters.searchDate;
      });
    }

    return filtered;
  };

  const filteredInterests = getFilteredInterests();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case "accepted":
        return <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400"><Check className="h-3 w-3 mr-1" />Accepted</Badge>;
      case "declined":
        return <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-400"><X className="h-3 w-3 mr-1" />Declined</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Interests</h1>
        <p className="text-muted-foreground">
          Manage your sent and received interests
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium text-foreground mb-2 block">
                Age Range
              </label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={filters.ageMin}
                  onChange={(e) => setFilters({ ...filters, ageMin: e.target.value })}
                  className="w-20"
                />
                <span className="text-muted-foreground">to</span>
                <Input
                  type="number"
                  placeholder="Max"
                  value={filters.ageMax}
                  onChange={(e) => setFilters({ ...filters, ageMax: e.target.value })}
                  className="w-20"
                />
              </div>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium text-foreground mb-2 block">
                Religion
              </label>
              <Input
                placeholder="Enter religion"
                value={filters.religion}
                onChange={(e) => setFilters({ ...filters, religion: e.target.value })}
              />
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium text-foreground mb-2 block">
                Date Received
              </label>
              <Input
                type="date"
                value={filters.searchDate}
                onChange={(e) => setFilters({ ...filters, searchDate: e.target.value })}
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as InterestTab)}>
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="received">Received</TabsTrigger>
          <TabsTrigger value="sent">Sent</TabsTrigger>
          <TabsTrigger value="accepted">Accepted</TabsTrigger>
          <TabsTrigger value="declined">Declined</TabsTrigger>
        </TabsList>

        {["received", "sent", "accepted", "declined"].map((tab) => (
          <TabsContent key={tab} value={tab}>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <Skeleton className="h-24 w-24 rounded-lg" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-4 w-1/2" />
                          <Skeleton className="h-4 w-2/3" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredInterests.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    {tab === "received" && "No interests received yet"}
                    {tab === "sent" && "No interests sent yet"}
                    {tab === "accepted" && "No accepted interests yet"}
                    {tab === "declined" && "No declined interests"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredInterests.map((interest) => (
                  <Card key={interest.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex flex-col md:flex-row gap-4">
                        {/* Profile Photo */}
                        <div className="flex-shrink-0">
                          <div className="h-24 w-24 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                            {interest.profile?.photos && interest.profile.photos.length > 0 ? (
                              <img
                                src={interest.profile.photos[0]}
                                alt="Profile"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="text-muted-foreground text-sm">No Photo</div>
                            )}
                          </div>
                        </div>

                        {/* Profile Details */}
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-semibold text-lg text-foreground">
                                Profile ID: {interest.profile?.id.slice(0, 8)}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {interest.profile?.date_of_birth && `${calculateAge(interest.profile.date_of_birth)} years`}
                                {interest.profile?.height_cm && ` • ${interest.profile.height_cm} cm`}
                              </p>
                            </div>
                            {tab === "sent" && getStatusBadge(interest.status)}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mb-3">
                            <p className="text-foreground">
                              <span className="text-muted-foreground">Religion:</span>{" "}
                              {interest.profile?.religion || "N/A"}
                            </p>
                            <p className="text-foreground">
                              <span className="text-muted-foreground">Caste:</span>{" "}
                              {interest.profile?.caste || "N/A"}
                            </p>
                            {interest.profile?.mother_tongue_id && (() => {
                              const mt = motherTongues.find(m => m.id === interest.profile?.mother_tongue_id);
                              return mt ? (
                                <p className="text-foreground">
                                  <span className="text-muted-foreground">Mother Tongue:</span> {mt.name}
                                </p>
                              ) : null;
                            })()}
                            <p className="text-foreground col-span-2">
                              <span className="text-muted-foreground">Location:</span>{" "}
                              {[interest.profile?.city, interest.profile?.state, interest.profile?.country]
                                .filter(Boolean)
                                .join(", ") || "N/A"}
                            </p>
                          </div>

                          {interest.message && (
                            <div className="bg-muted p-3 rounded-md mb-3">
                              <p className="text-sm text-foreground italic">"{interest.message}"</p>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {tab === "received" && "Received "}
                              {tab === "sent" && "Sent "}
                              {format(new Date(interest.created_at), "PPp")}
                            </span>
                            {interest.responded_at && (
                              <>
                                <span>•</span>
                                <span>Responded {format(new Date(interest.responded_at), "PPp")}</span>
                              </>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/profile/${interest.profile?.id}`)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View Profile
                            </Button>

                            {tab === "received" && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleAccept(interest.id, interest.sender_user_id)}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Accept
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleDecline(interest.id)}
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  Decline
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default Interests;
